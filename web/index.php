<?php
if (isset($_GET['token'])) {
    header('Location: sifre-belirle.php?token=' . urlencode($_GET['token']));
    exit;
}
?>
<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Öğrenci Takip Mobil</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="container">
        <div class="logo">🎓</div>
        <h1 class="title">Öğrenci Takip Mobil</h1>
        <p class="subtitle">Değerlendirme Sistemi</p>

        <div style="text-align: center; padding: 40px 0;">
            <p style="color: #555; font-size: 15px; line-height: 1.8;">
                Bu sayfa, Öğrenci Takip Mobil uygulaması için şifre belirleme hizmeti sunmaktadır.<br><br>
                Hesabınız oluşturulduktan sonra size gönderilen bağlantıyı kullanarak şifrenizi belirleyebilirsiniz.
            </p>
        </div>

        <div class="footer">
            Öğrenci Takip Mobil
        </div>
    </div>
</body>
</html>
