<?php
require_once 'config.php';

$error = '';
$success = false;
$tokenData = null;
$expired = false;

$token = isset($_GET['token']) ? trim($_GET['token']) : '';

if (empty($token)) {
    $expired = true;
} else {
    $tokenData = getTokenFromFirestore($token);
    if (!$tokenData) {
        $expired = true;
    } elseif ($tokenData['used']) {
        $expired = true;
    }
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && $tokenData && !$expired) {
    $newPassword = isset($_POST['password']) ? $_POST['password'] : '';
    $confirmPassword = isset($_POST['confirm_password']) ? $_POST['confirm_password'] : '';

    if (strlen($newPassword) < 6) {
        $error = 'Şifre en az 6 karakter olmalıdır.';
    } elseif ($newPassword !== $confirmPassword) {
        $error = 'Şifreler eşleşmiyor.';
    } else {
        $result = updatePassword($tokenData, $newPassword);
        if ($result === true) {
            markTokenAsUsed($token);
            $success = true;
        } else {
            $error = $result;
        }
    }
}

function getTokenFromFirestore($token) {
    $url = FIRESTORE_BASE_URL . '/passwordTokens/' . urlencode($token);
    $response = firebaseRequest($url, 'GET');

    if (!$response || isset($response['error'])) {
        return null;
    }

    $fields = isset($response['fields']) ? $response['fields'] : [];
    return [
        'tc' => getFieldValue($fields, 'tc'),
        'tempPassword' => getFieldValue($fields, 'tempPassword'),
        'contactEmail' => getFieldValue($fields, 'contactEmail'),
        'fullName' => getFieldValue($fields, 'fullName'),
        'role' => getFieldValue($fields, 'role'),
        'used' => getFieldBool($fields, 'used'),
    ];
}

function updatePassword($tokenData, $newPassword) {
    $email = $tokenData['tc'] . '@ogrenci.local';

    $signInUrl = AUTH_BASE_URL . '/accounts:signInWithPassword?key=' . FIREBASE_API_KEY;
    $signInData = json_encode([
        'email' => $email,
        'password' => $tokenData['tempPassword'],
        'returnSecureToken' => true,
    ]);

    $signInResponse = firebaseRequest($signInUrl, 'POST', $signInData);

    if (!$signInResponse || isset($signInResponse['error'])) {
        return 'Bu bağlantı artık geçerli değil. Lütfen yöneticinizle iletişime geçiniz.';
    }

    $idToken = $signInResponse['idToken'];

    $updateUrl = AUTH_BASE_URL . '/accounts:update?key=' . FIREBASE_API_KEY;
    $updateData = json_encode([
        'idToken' => $idToken,
        'password' => $newPassword,
        'returnSecureToken' => false,
    ]);

    $updateResponse = firebaseRequest($updateUrl, 'POST', $updateData);

    if (!$updateResponse || isset($updateResponse['error'])) {
        return 'Şifre güncellenirken bir hata oluştu. Lütfen tekrar deneyiniz.';
    }

    return true;
}

function markTokenAsUsed($token) {
    $url = FIRESTORE_BASE_URL . '/passwordTokens/' . urlencode($token) . '?updateMask.fieldPaths=used';
    $data = json_encode([
        'fields' => [
            'used' => ['booleanValue' => true],
        ],
    ]);
    firebaseRequest($url, 'PATCH', $data);
}

function firebaseRequest($url, $method = 'GET', $data = null) {
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 30);

    if ($method === 'POST') {
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, $data);
        curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    } elseif ($method === 'PATCH') {
        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, 'PATCH');
        curl_setopt($ch, CURLOPT_POSTFIELDS, $data);
        curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    }

    $response = curl_exec($ch);
    curl_close($ch);

    return $response ? json_decode($response, true) : null;
}

function getFieldValue($fields, $key) {
    if (isset($fields[$key]['stringValue'])) {
        return $fields[$key]['stringValue'];
    }
    return '';
}

function getFieldBool($fields, $key) {
    if (isset($fields[$key]['booleanValue'])) {
        return $fields[$key]['booleanValue'];
    }
    return false;
}

$roleLabels = [
    'student' => 'Öğrenci',
    'parent' => 'Veli',
    'teacher' => 'Öğretmen',
    'hoca' => 'Hoca',
    'manager' => 'Yönetici',
    'admin' => 'Admin',
];
?>
<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Şifre Belirleme - Öğrenci Takip Mobil</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="container">
        <div class="logo">🎓</div>
        <h1 class="title">Öğrenci Takip Mobil</h1>
        <p class="subtitle">Şifre Belirleme</p>

        <?php if ($expired): ?>
            <div class="expired-container">
                <div class="expired-icon">⚠️</div>
                <h2>Bağlantı Geçersiz</h2>
                <p>Bu şifre belirleme bağlantısı geçersiz veya daha önce kullanılmış.<br>Lütfen yöneticinizle iletişime geçiniz.</p>
            </div>

        <?php elseif ($success): ?>
            <div class="success-container">
                <div class="success-icon">✅</div>
                <h2>Şifreniz Oluşturuldu!</h2>
                <p>Hesabınız kullanıma açılmıştır.<br><br>
                <strong>Öğrenci Takip Mobil</strong> mobil uygulamasından<br>
                TC kimlik numaranız ve belirlediğiniz şifre ile<br>
                giriş yapabilirsiniz.</p>
            </div>

        <?php else: ?>
            <div class="user-info">
                <p><strong>Ad Soyad:</strong> <?php echo htmlspecialchars($tokenData['fullName']); ?></p>
                <p><strong>Hesap Türü:</strong> <?php echo htmlspecialchars($roleLabels[$tokenData['role']] ?? $tokenData['role']); ?></p>
                <p><strong>TC Kimlik No:</strong> <?php echo htmlspecialchars($tokenData['tc']); ?></p>
            </div>

            <?php if ($error): ?>
                <div class="alert alert-error"><?php echo htmlspecialchars($error); ?></div>
            <?php endif; ?>

            <form method="POST" action="?token=<?php echo htmlspecialchars($token); ?>" id="passwordForm">
                <div class="form-group">
                    <label for="password">Şifrenizi Belirleyiniz</label>
                    <input type="password" id="password" name="password" required minlength="6" placeholder="En az 6 karakter">
                </div>

                <div class="form-group">
                    <label for="confirm_password">Şifrenizi Tekrar Giriniz</label>
                    <input type="password" id="confirm_password" name="confirm_password" required minlength="6" placeholder="Şifrenizi tekrar giriniz">
                    <p class="password-match" id="matchMsg"></p>
                </div>

                <button type="submit" class="btn btn-primary" id="submitBtn">Şifreyi Kaydet</button>
            </form>

            <script>
                var pw = document.getElementById('password');
                var cpw = document.getElementById('confirm_password');
                var msg = document.getElementById('matchMsg');
                var btn = document.getElementById('submitBtn');

                function check() {
                    if (cpw.value.length === 0) { msg.textContent = ''; return; }
                    if (pw.value === cpw.value) {
                        msg.textContent = 'Şifreler eşleşiyor';
                        msg.style.color = '#16a34a';
                    } else {
                        msg.textContent = 'Şifreler eşleşmiyor';
                        msg.style.color = '#dc2626';
                    }
                }
                pw.addEventListener('input', check);
                cpw.addEventListener('input', check);

                document.getElementById('passwordForm').addEventListener('submit', function() {
                    btn.disabled = true;
                    btn.textContent = 'Kaydediliyor...';
                });
            </script>
        <?php endif; ?>

        <div class="footer">
            Öğrenci Takip Mobil
        </div>
    </div>
</body>
</html>
