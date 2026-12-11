# Öğrenci Takip Mobil – Mobil Öğrenci Takip Sistemi

[Türkçe](#türkçe) | [English](#english)

![React Native](https://img.shields.io/badge/React_Native-0.81-61DAFB?logo=react&logoColor=black)
![Expo](https://img.shields.io/badge/Expo-SDK_54-000020?logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth_%26_Firestore-FFCA28?logo=firebase&logoColor=black)
![PHP](https://img.shields.io/badge/PHP-777BB4?logo=php&logoColor=white)

<p>
  <img src="docs/ekran-goruntuleri/01-uygulama-giris.png" alt="Uygulama giriş ekranı" width="260">
  &nbsp;
  <img src="docs/ekran-goruntuleri/02-sifre-belirleme-sayfasi.png" alt="Şifre belirleme sayfası" width="520">
</p>

---

## Türkçe

### Hakkında
Okul ve kurslar için geliştirilmiş, telefonda çalışan bir öğrenci takip uygulamasıdır. Yöneticiler sınıfları ve hesapları yönetir; hocalar ve öğretmenler yoklama, değerlendirme ve sınav sonuçlarını girer; veliler ve öğrenciler kendi bilgilerini takip eder. Hesap açılan kişiye e-postayla şifre belirleme bağlantısı gönderilir.

### Depodaki klasörler
| Klasör | Açıklama |
|---|---|
| `mertcanprojeöğrenci/` | **Asıl mobil uygulama** (React Native + Expo + Firebase) |
| `web/` | Şifre belirleme sayfası ve e-posta gönderme servisi (PHP) |
| `ogrenci-takip/` | Projenin ilk Expo başlangıç şablonu |
| `enfa_takip_web_sitesi/backend/` | Planlanan web sitesi arka ucu için örnek ayar dosyası (`.env.example`) |

### Özellikler
- **6 rol:** Admin, yönetici, hoca, öğretmen, veli, öğrenci. Her rolün kendi menüsü ve ekranları vardır.
- **Sınıflar:** Akademik ve dini ders sınıfları, branş ve seviye sistemi
- **Hesap açma:** Admin veya yönetici hesap açar; kişiye e-postayla tek kullanımlık şifre belirleme bağlantısı gider. Girişte TC kimlik no ve şifre kullanılır.
- **Yoklama:** Ders bazlı yoklama alma ve geçmişini görme
- **Değerlendirme:** Öğrenci ve sınıf bazında değerlendirme
- **Sınavlar:** Sınav sonuçları ve öğrenci ilerleme grafikleri
- **Veli ve öğrenci paneli:** Yoklama, değerlendirme, sınav sonuçları ve raporlar
- **Bildirimler**, açık ve koyu tema, yan menü (hamburger) ile gezinme

### Kullanılan teknolojiler
- **Mobil uygulama:** React Native 0.81, **Expo SDK 54**, **Expo Router**, **TypeScript**
- **Durum yönetimi:** Zustand
- **Formlar ve doğrulama:** React Hook Form + Zod
- **Grafikler:** react-native-gifted-charts
- **Arka uç:** Firebase Authentication, Cloud Firestore, Firebase Storage
- **Web servisi (`web/`):** PHP, Firestore REST API, Gmail SMTP

### Veritabanı
Veriler **Cloud Firestore** üzerinde tutulur. Erişim kuralları `mertcanprojeöğrenci/firestore.rules` dosyasındadır.

| Koleksiyon | İçerik |
|---|---|
| `schools`, `classes` | Okullar ve sınıflar |
| `users`, `students`, `teachers`, `parents` | Hesaplar ve rollere göre bilgiler |
| `attendance` | Yoklamalar |
| `studentEvaluations`, `classEvaluations` | Değerlendirmeler |
| `examResults`, `religiousExamResults` | Sınav sonuçları |
| `notifications` | Bildirimler |
| `passwordTokens` | Tek kullanımlık şifre belirleme bağlantıları |

### Kurulum
1. [Firebase Console](https://console.firebase.google.com/)'da yeni bir proje açın. **Authentication** bölümünde **E-posta/Şifre** girişini, ardından **Firestore**'u etkinleştirin.
2. `mertcanprojeöğrenci/src/firebase/config.ts` dosyasındaki `BURAYA_...` yazan yerlere kendi Firebase web uygulaması bilgilerinizi yazın.
3. `firestore.rules` dosyasını Firebase Console'da **Firestore → Kurallar** bölümüne yapıştırıp yayınlayın.
4. Uygulamayı çalıştırın:
   ```bash
   cd mertcanprojeöğrenci
   npm install
   npx expo start
   ```
   Telefonda **Expo Go** uygulamasıyla QR kodu okutun.
5. Deneme hesapları için `seed-demo.mjs` dosyasındaki Firebase bilgilerini ve `BURAYA_DEMO_SIFRESI` alanını doldurup `node seed-demo.mjs` çalıştırın.
6. **E-posta servisi (isteğe bağlı):** `web/` klasörünü PHP destekli bir sunucuya yükleyin. `web/config.php` içindeki Firebase bilgilerini ve Gmail **uygulama şifresini** yazın. Bu dosyayı gerçek bilgilerle GitHub'a göndermeyin.

### Kendinize uyarlama
- **Branşlar, sınıf türleri ve roller:** `src/constants/index.ts` dosyasındaki `BRANSLAR`, `CLASS_TYPES` ve `ROLES` listelerini değiştirin.
- **Uygulama adı ve simgesi:** `app.json` içindeki `name` ve `icon` alanları ile `assets/` klasörü.
- **Renkler:** `src/theme/colors.ts` dosyası.
- **E-posta metni:** `web/send-email.php` içindeki e-posta şablonu.
- **Şifre belirleme adresi:** `app/(admin)/create-account.tsx` ve `app/(manager)/create-account.tsx` içindeki `PASSWORD_SET_BASE_URL` ve `SEND_EMAIL_URL` değerlerini kendi sunucu adresinizle değiştirin. `web/config.php` içindeki `SITE_URL` de aynı adres olmalıdır.

---

## English

### About
A mobile student tracking app for schools and courses. Admins and managers manage classes and accounts; teachers record attendance, evaluations and exam results; parents and students follow their own data. New users receive a one-time password setup link by email.

### Repository layout
- `mertcanprojeöğrenci/` – **the main mobile app** (React Native + Expo + Firebase)
- `web/` – password setup page and email sender (PHP)
- `ogrenci-takip/` – the initial Expo starter template
- `enfa_takip_web_sitesi/backend/` – sample environment file for a planned web backend

### Features
- Six roles: admin, manager, hoca (religious teacher), teacher, parent, student
- Academic and religious classes, subjects and levels
- Accounts created by admins, password setup via emailed one-time link, login with national ID and password
- Attendance, student and class evaluations, exam results and progress charts
- Parent and student views, notifications, light and dark theme

### Tech stack
React Native 0.81, Expo SDK 54, Expo Router, TypeScript, Zustand, React Hook Form, Zod, react-native-gifted-charts, Firebase Authentication, Cloud Firestore, Firebase Storage. The `web/` service uses PHP, the Firestore REST API and Gmail SMTP.

### Database
Cloud Firestore with collections for schools, classes, users, students, attendance, evaluations, exam results, notifications and password tokens. Security rules are in `mertcanprojeöğrenci/firestore.rules`.

### Getting started
1. Create a Firebase project and enable Email/Password authentication and Firestore.
2. Fill in the `BURAYA_...` placeholders in `mertcanprojeöğrenci/src/firebase/config.ts`.
3. Publish `firestore.rules` in the Firebase Console.
4. Run `npm install` and `npx expo start` inside `mertcanprojeöğrenci/`, then open it with Expo Go.
5. Optionally fill in `seed-demo.mjs` and run `node seed-demo.mjs` for demo accounts.
6. Optionally host `web/` on a PHP server and fill in `web/config.php`. Never commit real credentials.

### Customizing
- Subjects, class types and roles: `src/constants/index.ts`
- App name and icon: `app.json`
- Colors: `src/theme/colors.ts`
- Email template: `web/send-email.php`

---

**Geliştirici / Developer:** Mert Can Tırık

Tüm hakları saklıdır. Bu depo portföy amacıyla paylaşılmıştır. / All rights reserved. Shared for portfolio purposes.
