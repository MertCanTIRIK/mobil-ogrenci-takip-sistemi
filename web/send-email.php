<?php
require_once 'config.php';
require_once 'smtp-mail.php';

header('Content-Type: application/json; charset=utf-8');
// Sadece kendi sitemizden gelen tarayıcı isteklerine izin ver (mobil uygulama CORS'tan etkilenmez)
header('Access-Control-Allow-Origin: ' . SITE_URL);
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Sadece POST metodu kabul edilir']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

$to = isset($input['email']) ? trim($input['email']) : '';
$fullName = isset($input['fullName']) ? trim($input['fullName']) : '';
$token = isset($input['token']) ? trim($input['token']) : '';
$tc = isset($input['tc']) ? trim($input['tc']) : '';

if (empty($to) || empty($token) || empty($fullName)) {
    http_response_code(400);
    echo json_encode(['error' => 'email, fullName ve token zorunludur']);
    exit;
}

// Güvenlik: Sadece uygulamanın gerçekten oluşturduğu, henüz kullanılmamış bir şifre
// belirleme bağlantısı için ve o bağlantıya kayıtlı e-posta adresine gönderim yapılır.
// Böylece bu adres başkaları tarafından istenilen kişiye e-posta göndermek için kullanılamaz.
$tokenKaydi = sifreTokeniGetir($token);
if (!$tokenKaydi || $tokenKaydi['used'] || strcasecmp($tokenKaydi['contactEmail'], $to) !== 0) {
    http_response_code(403);
    echo json_encode(['error' => 'Geçersiz veya kullanılmış bağlantı']);
    exit;
}

// Ad ve TC kullanıcıdan değil, kayıttan alınır; e-postaya yazılmadan önce HTML'e karşı korunur
$fullName = htmlspecialchars($tokenKaydi['fullName'] !== '' ? $tokenKaydi['fullName'] : $fullName, ENT_QUOTES, 'UTF-8');
$tc = htmlspecialchars($tokenKaydi['tc'], ENT_QUOTES, 'UTF-8');

$setupLink = SITE_URL . '/sifre-belirle.php?token=' . urlencode($token);

$subject = 'Öğrenci Takip Mobil - Şifre Belirleme';

$htmlBody = "
<html>
<head><meta charset='UTF-8'></head>
<body style='font-family: Segoe UI, Tahoma, sans-serif; background: #f5f5f5; padding: 20px;'>
    <div style='max-width: 500px; margin: 0 auto; background: #fff; border-radius: 12px; padding: 32px; box-shadow: 0 2px 12px rgba(0,0,0,0.1);'>
        <div style='text-align: center; font-size: 40px; margin-bottom: 8px;'>🎓</div>
        <h2 style='text-align: center; color: #1a1a2e; margin-bottom: 4px;'>Öğrenci Takip Mobil</h2>
        <p style='text-align: center; color: #666; font-size: 13px; margin-bottom: 24px;'>Değerlendirme Sistemi</p>

        <p style='color: #333; font-size: 15px;'>Merhaba <strong>{$fullName}</strong>,</p>
        <p style='color: #555; font-size: 14px; line-height: 1.6;'>Öğrenci Takip Mobil hesabınız oluşturuldu. Hesabınızı aktifleştirmek için aşağıdaki butona tıklayarak şifrenizi belirleyiniz.</p>

        <div style='background: #f0f4ff; border-radius: 8px; padding: 12px; margin: 20px 0; border-left: 4px solid #2563eb;'>
            <p style='margin: 0; color: #333; font-size: 14px;'><strong>TC Kimlik No:</strong> {$tc}</p>
        </div>

        <div style='text-align: center; margin: 28px 0;'>
            <a href='{$setupLink}' style='display: inline-block; background: #2563eb; color: #fff; padding: 14px 40px; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 15px;'>Şifremi Belirle</a>
        </div>

        <p style='color: #999; font-size: 12px; text-align: center;'>Bu bağlantı tek kullanımlıktır. Şifrenizi belirledikten sonra geçersiz olacaktır.</p>
        <hr style='border: none; border-top: 1px solid #eee; margin: 20px 0;'>
        <p style='color: #aaa; font-size: 11px; text-align: center;'>Öğrenci Takip Mobil</p>
    </div>
</body>
</html>
";

$result = smtpSendMail($to, $subject, $htmlBody);

if ($result === true) {
    echo json_encode(['success' => true, 'message' => 'E-posta gönderildi']);
} else {
    http_response_code(500);
    echo json_encode(['error' => $result]);
}


// Firestore'daki şifre belirleme kaydını okur (sifre-belirle.php ile aynı kaynak)
function sifreTokeniGetir($token) {
    $ch = curl_init(FIRESTORE_BASE_URL . '/passwordTokens/' . urlencode($token));
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 30);
    $yanit = json_decode(curl_exec($ch), true);
    curl_close($ch);

    if (!$yanit || isset($yanit['error']) || !isset($yanit['fields'])) {
        return null;
    }
    $alan = $yanit['fields'];
    return [
        'contactEmail' => isset($alan['contactEmail']['stringValue']) ? $alan['contactEmail']['stringValue'] : '',
        'fullName' => isset($alan['fullName']['stringValue']) ? $alan['fullName']['stringValue'] : '',
        'tc' => isset($alan['tc']['stringValue']) ? $alan['tc']['stringValue'] : '',
        'used' => isset($alan['used']['booleanValue']) ? $alan['used']['booleanValue'] : false,
    ];
}
