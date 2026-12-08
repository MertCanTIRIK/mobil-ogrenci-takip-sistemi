<?php
function smtpSendMail($to, $subject, $htmlBody) {
    $host = SMTP_HOST;
    $port = SMTP_PORT;
    $username = SMTP_EMAIL;
    $password = SMTP_PASSWORD;
    $fromName = SMTP_FROM_NAME;

    $socket = @fsockopen('tcp://' . $host, $port, $errno, $errstr, 30);
    if (!$socket) {
        return 'Bağlantı hatası: ' . $errstr;
    }

    $response = fgets($socket, 512);
    if (substr($response, 0, 3) !== '220') {
        fclose($socket);
        return 'Sunucu bağlantı hatası';
    }

    sendCmd($socket, "EHLO localhost");
    sendCmd($socket, "STARTTLS");

    stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT);

    sendCmd($socket, "EHLO localhost");
    sendCmd($socket, "AUTH LOGIN");
    sendCmd($socket, base64_encode($username));
    $authResponse = sendCmd($socket, base64_encode($password));

    if (strpos($authResponse, '235') === false) {
        fclose($socket);
        return 'SMTP kimlik doğrulama hatası';
    }

    sendCmd($socket, "MAIL FROM:<{$username}>");
    sendCmd($socket, "RCPT TO:<{$to}>");
    sendCmd($socket, "DATA");

    $boundary = md5(time());
    $headers = "From: {$fromName} <{$username}>\r\n";
    $headers .= "To: <{$to}>\r\n";
    $headers .= "Subject: =?UTF-8?B?" . base64_encode($subject) . "?=\r\n";
    $headers .= "MIME-Version: 1.0\r\n";
    $headers .= "Content-Type: text/html; charset=UTF-8\r\n";
    $headers .= "\r\n";

    $message = $headers . $htmlBody . "\r\n.\r\n";
    $result = sendCmd($socket, $message);

    sendCmd($socket, "QUIT");
    fclose($socket);

    if (strpos($result, '250') !== false) {
        return true;
    }
    return 'E-posta gönderilemedi';
}

function sendCmd($socket, $cmd) {
    fputs($socket, $cmd . "\r\n");
    $response = '';
    while ($line = fgets($socket, 512)) {
        $response .= $line;
        if (substr($line, 3, 1) === ' ' || substr($line, 3, 1) === "\r") {
            break;
        }
    }
    return $response;
}
