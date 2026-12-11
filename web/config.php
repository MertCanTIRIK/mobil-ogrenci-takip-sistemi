<?php
// UYARI: Gerçek anahtar ve şifreleri bu dosyaya yazıp GitHub'a göndermeyin.
// Aşağıdaki BURAYA_... yazan yerlere kendi bilgilerinizi yapıştırın.
define('FIREBASE_API_KEY', 'BURAYA_FIREBASE_API_ANAHTARINIZI_YAPISTIRIN');
define('FIREBASE_PROJECT_ID', 'BURAYA_FIREBASE_PROJE_ID_YAPISTIRIN');
define('FIRESTORE_BASE_URL', 'https://firestore.googleapis.com/v1/projects/' . FIREBASE_PROJECT_ID . '/databases/(default)/documents');
define('AUTH_BASE_URL', 'https://identitytoolkit.googleapis.com/v1');
define('SITE_URL', 'https://siteniz.example.com');

define('SMTP_HOST', 'smtp.gmail.com');
define('SMTP_PORT', 587);
define('SMTP_EMAIL', 'BURAYA_GMAIL_ADRESINIZI_YAZIN');
define('SMTP_PASSWORD', 'BURAYA_16_HANELI_SMTP_UYGULAMA_SIFRENIZI_YAPISTIRIN');
define('SMTP_FROM_NAME', 'Öğrenci Takip Mobil');
