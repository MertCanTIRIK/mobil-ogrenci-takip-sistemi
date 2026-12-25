# Öğrenci Takip Mobil

[Türkçe](#türkçe) | [English](#english)

![React Native](https://img.shields.io/badge/React_Native-0.81-61DAFB?logo=react&logoColor=black)
![Expo](https://img.shields.io/badge/Expo-SDK_54-000020?logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth_%26_Firestore-FFCA28?logo=firebase&logoColor=black)
![PHP](https://img.shields.io/badge/PHP-777BB4?logo=php&logoColor=white)

<p align="center"><img src="docs/ekran-goruntuleri/tanitim.gif" alt="Kısa tanıtım videosu / Short demo" width="300"></p>

| | | |
|---|---|---|
| <img src="docs/ekran-goruntuleri/01-uygulama-giris.png" alt="Giriş" width="200"><br>Giriş / Login | <img src="docs/ekran-goruntuleri/03-panel.png" alt="Panel" width="200"><br>Yönetici paneli / Dashboard | <img src="docs/ekran-goruntuleri/04-yoklama.png" alt="Yoklama" width="200"><br>Yoklama / Attendance |
| <img src="docs/ekran-goruntuleri/05-degerlendirme.png" alt="Değerlendirme" width="200"><br>Değerlendirme / Evaluations | <img src="docs/ekran-goruntuleri/06-raporlar.png" alt="Raporlar" width="200"><br>Raporlar / Reports | <img src="docs/ekran-goruntuleri/07-koyu-tema.png" alt="Koyu tema" width="200"><br>Koyu tema / Dark theme |

<p align="center"><img src="docs/ekran-goruntuleri/02-sifre-belirleme-sayfasi.png" alt="Şifre belirleme sayfası / Password setup page" width="520"></p>

<sub>Görüntüler uygulamanın tarayıcıda açılmış hâlinden, uydurma örnek verilerle alınmıştır. / Captured from the app running in a browser with fictional sample data.</sub>

---

## Türkçe

### Bu proje ne işe yarar?
Okul ve kurslar için hazırlanmış bir telefon uygulamasıdır. Yoklama, değerlendirme ve sınav sonuçları tek yerde toplanır. Öğretmen bilgiyi telefonundan girer, veli çocuğunun durumunu kendi telefonundan görür. Herkes giriş yaptığında sadece kendi rolüne uygun ekranları görür.

### Kim ne yapar?
| Rol | Yapabildikleri |
|---|---|
| **Admin** | Kurumları, sınıfları ve bütün hesapları yönetir; yoklama, değerlendirme ve raporları görür |
| **Yönetici** | Kendi kurumunun sınıflarını ve hesaplarını yönetir |
| **Öğretmen** | Akademik sınıflarında değerlendirme yapar, sınav sonuçlarını girer |
| **Hoca** | Dini ders sınıflarında yoklama, değerlendirme ve sınav işlemlerini yapar |
| **Veli** | Çocuğunun yoklama, değerlendirme, sınav ve raporlarını takip eder |
| **Öğrenci** | Kendi sınıfını, sınav sonuçlarını ve ilerleme grafiğini görür |

### Uygulama nasıl işler?
1. Admin veya yönetici, uygulamadan yeni bir hesap açar.
2. Kişiye e-postayla tek kullanımlık bir bağlantı gider ve şifresini kendisi belirler.
3. Kişi TC kimlik numarası ve şifresiyle giriş yapar.
4. Sol üstteki menüden kendi ekranlarına ulaşır.

### Özellikler
- Akademik ve dini ders sınıfları, branş ve seviye sistemi
- Yoklama alma ve tarihe göre geçmişi görme
- Öğrenci ve sınıf bazında puanlı, açıklamalı değerlendirme
- Sınav sonuçları, ders ortalamaları ve gelişim grafikleri
- Bildirimler, açık ve koyu tema

### Depodaki klasörler
| Klasör | Açıklama |
|---|---|
| `mertcanprojeöğrenci/` | **Asıl mobil uygulama** |
| `mertcanprojeöğrenci/app/` | Ekranlar. Her rolün kendi klasörü vardır. |
| `mertcanprojeöğrenci/src/` | Ortak parçalar, renkler, sabitler ve veri işlemleri |
| `web/` | Şifre belirleme sayfası ve e-posta gönderme servisi (PHP) |

### Kullanılan teknolojiler
| Teknoloji | Ne için kullanıldı? |
|---|---|
| **React Native 0.81** ve **Expo SDK 54** | Android ve iPhone'da çalışan uygulama |
| **TypeScript**, **Expo Router** | Kodlama dili ve ekranlar arası geçiş |
| **Firebase Authentication** | Giriş ve şifre işlemleri |
| **Cloud Firestore** | Bilgilerin saklandığı veritabanı |
| **Zustand** | Uygulama içindeki bilgilerin yönetimi |
| **React Hook Form** ve **Zod** | Formlar ve bilgi doğrulama |
| **react-native-gifted-charts** | Grafikler |
| **PHP** | Şifre belirleme sayfası ve e-posta gönderimi |

### Veritabanı
Bilgiler Google'ın bulut veritabanı **Cloud Firestore**'da durur. Tablo yerine "koleksiyon" (benzer kayıtların toplandığı klasör) kullanılır. Koleksiyonları elle açmanız gerekmez, ilk kayıtta oluşurlar.

| Koleksiyon | İçinde ne var? |
|---|---|
| `schools`, `classes` | Kurumlar ve sınıflar |
| `users` | Bütün hesaplar ve rolleri |
| `students` | Öğrencinin sınıf ve veli bağlantısı |
| `attendance` | Yoklamalar |
| `studentEvaluations2`, `classEvaluations2` | Öğrenci ve sınıf değerlendirmeleri |
| `examResults`, `religiousExamResults` | Akademik ve dini sınav sonuçları |
| `notifications` | Bildirimler |
| `passwordTokens` | Tek kullanımlık şifre belirleme bağlantıları |

Kimin hangi bilgiyi görebileceğini `mertcanprojeöğrenci/firestore.rules` dosyası belirler.

> ⚠️ Bu kural dosyası bir **başlangıç örneğidir**. `attendance`, `religiousExamResults`, `studentEvaluations2`, `classEvaluations2` ve `passwordTokens` için henüz kural içermez; Firestore kuralı olmayan koleksiyona erişimi reddeder. Uygulamayı gerçekten kullanmadan önce kendi rollerinize göre bu kuralları ekleyin.

### Kurulum
**1. Projeyi indirin.** İki yoldan biri yeterlidir:

- **Kolay yol:** Bu sayfanın üstündeki yeşil **Code** düğmesine basın, **Download ZIP** seçin ve inen dosyayı klasöre çıkarın.
- **Git ile:**
  ```bash
  git clone https://github.com/MertCanTIRIK/mobil-ogrenci-takip-sistemi.git
  cd mobil-ogrenci-takip-sistemi
  ```

**2. Gerekli programları kurun:** Bilgisayara [Node.js](https://nodejs.org/) (20.19 veya üstü), telefona **Expo Go** uygulaması.

**3. Firebase projesi açın.** [Firebase Console](https://console.firebase.google.com/) adresinde:
1. Yeni proje oluşturun.
2. **Authentication** bölümünde **E-posta/Şifre** girişini açın.
3. **Firestore Database** oluşturun.
4. `mertcanprojeöğrenci/firestore.rules` içeriğini **Firestore → Kurallar** bölümüne yapıştırıp yayınlayın.
5. Proje ayarlarından bir **Web uygulaması** ekleyin ve verilen bilgileri kopyalayın.

**4. Bilgilerinizi yazın.** `mertcanprojeöğrenci/src/firebase/config.ts` dosyasındaki `BURAYA_...` yazan yerlere Firebase bilgilerinizi girin.

**5. Uygulamayı başlatın:**
```bash
cd mertcanprojeöğrenci
npm install
npx expo start
```
Ekrana gelen QR kodu telefondaki Expo Go ile okutun. Telefon ve bilgisayar aynı Wi-Fi ağında olmalıdır.

**6. İlk admin hesabını açın.** Uygulamada dışarıdan kayıt olunamaz, bu yüzden ilk admini Firebase Console'dan siz eklersiniz:
1. **Authentication → Kullanıcı ekle:** e-posta olarak `TCNUMARASI@ogrenci.local` yazın (örnek: `12345678901@ogrenci.local`) ve en az 6 karakterlik bir şifre belirleyin.
2. Oluşan kullanıcının **UID** değerini kopyalayın.
3. **Firestore**'da `users` koleksiyonuna, kimliği bu UID olan bir belge ekleyin. Alanlar: `role` = `admin`, `fullName`, `email`, `phone`, `tc`, `profilePhoto` (boş olabilir).

Artık TC numaranız ve şifrenizle giriş yapıp diğer hesapları uygulamadan açabilirsiniz.

**7. E-posta servisi (isteğe bağlı).** Şifre belirleme bağlantılarının gitmesi için `web/` klasörünü PHP destekli bir sunucuya yükleyin ve `web/config.php` içindeki Firebase ve Gmail **uygulama şifresi** bilgilerini doldurun. Bu dosyayı gerçek bilgilerle GitHub'a göndermeyin.

### Sık karşılaşılan sorunlar
| Sorun | Çözüm |
|---|---|
| Girişte "TC kimlik numarası veya şifre hatalı" | 6. adımdaki e-postanın `TC@ogrenci.local` biçiminde olduğunu kontrol edin. |
| "Kullanıcı profili bulunamadı" | `users` koleksiyonundaki belgenin kimliği UID ile aynı değildir. |
| "Missing or insufficient permissions" | İlgili koleksiyon için `firestore.rules` dosyasına kural ekleyin. |
| QR kod açılmıyor | Aynı Wi-Fi'ye bağlanın veya `npx expo start --tunnel` deneyin. |

### Kendinize uyarlama
- **Branşlar, sınıf türleri ve yoklama çeşitleri:** `src/constants/index.ts`
- **Uygulama adı ve simgesi:** `app.json` ve `assets/`
- **Renkler:** `src/theme/colors.ts`
- **E-posta metni:** `web/send-email.php`
- **Şifre belirleme adresi:** `app/(admin)/create-account.tsx` ve `app/(manager)/create-account.tsx` içindeki `PASSWORD_SET_BASE_URL` ve `SEND_EMAIL_URL`. `web/config.php` içindeki `SITE_URL` de aynı adres olmalıdır.

---

## English

### What does this project do?
It is a phone app for schools and courses that keeps attendance, evaluations and exam results in one place. Teachers enter information from their phones and parents follow their child's progress from theirs. After logging in, everyone sees only the screens that match their role.

### Who does what?
| Role | What they can do |
|---|---|
| **Admin** | Manages institutions, classes and all accounts; sees attendance, evaluations and reports |
| **Manager** | Manages the classes and accounts of their own institution |
| **Teacher** | Writes evaluations and enters exam results for academic classes |
| **Hoca** (religious teacher) | Handles attendance, evaluations and exams for religious classes |
| **Parent** | Follows their child's attendance, evaluations, exams and reports |
| **Student** | Sees their own class, exam results and progress chart |

### How does the app work?
1. An admin or manager creates a new account in the app.
2. The person receives a one-time link by email and sets their own password.
3. They log in with their national ID number and password.
4. They reach their screens from the menu at the top left.

### Features
- Academic and religious classes, subjects and levels
- Taking attendance and viewing past days
- Student and class evaluations with scores and comments
- Exam results, subject averages and progress charts
- Notifications, light and dark theme

The interface is in Turkish.

### Repository layout
| Folder | Description |
|---|---|
| `mertcanprojeöğrenci/` | **The mobile app itself** |
| `mertcanprojeöğrenci/app/` | Screens, one folder per role |
| `mertcanprojeöğrenci/src/` | Shared components, colors, constants and data code |
| `web/` | Password setup page and email service (PHP) |

### Tech stack
| Technology | Used for |
|---|---|
| **React Native 0.81** and **Expo SDK 54** | The app for Android and iPhone |
| **TypeScript**, **Expo Router** | Language and navigation between screens |
| **Firebase Authentication** | Login and passwords |
| **Cloud Firestore** | The database |
| **Zustand** | Managing data inside the app |
| **React Hook Form** and **Zod** | Forms and validation |
| **react-native-gifted-charts** | Charts |
| **PHP** | Password setup page and sending email |

### Database
Data is stored in **Cloud Firestore**, Google's cloud database. It uses "collections" (folders of similar records) instead of tables. You do not need to create them by hand; they appear with the first record.

| Collection | Contents |
|---|---|
| `schools`, `classes` | Institutions and classes |
| `users` | All accounts and their roles |
| `students` | A student's class and parent links |
| `attendance` | Attendance records |
| `studentEvaluations2`, `classEvaluations2` | Student and class evaluations |
| `examResults`, `religiousExamResults` | Academic and religious exam results |
| `notifications` | Notifications |
| `passwordTokens` | One-time password setup links |

`mertcanprojeöğrenci/firestore.rules` decides who can see what.

> ⚠️ This rules file is a **starting example**. It does not yet contain rules for `attendance`, `religiousExamResults`, `studentEvaluations2`, `classEvaluations2` and `passwordTokens`, and Firestore denies access to collections without a rule. Add rules that fit your own roles before using the app for real.

### Installation
**1. Download the project.** Either way works:

- **Easy way:** press the green **Code** button at the top of this page, choose **Download ZIP** and extract the file.
- **With Git:**
  ```bash
  git clone https://github.com/MertCanTIRIK/mobil-ogrenci-takip-sistemi.git
  cd mobil-ogrenci-takip-sistemi
  ```

**2. Install the required programs:** [Node.js](https://nodejs.org/) (20.19 or newer) on your computer and the **Expo Go** app on your phone.

**3. Create a Firebase project** in the [Firebase Console](https://console.firebase.google.com/):
1. Create a new project.
2. Enable **Email/Password** sign-in under **Authentication**.
3. Create a **Firestore Database**.
4. Paste the contents of `mertcanprojeöğrenci/firestore.rules` into **Firestore → Rules** and publish.
5. Add a **Web app** in the project settings and copy the values it gives you.

**4. Enter your values** in place of the `BURAYA_...` texts in `mertcanprojeöğrenci/src/firebase/config.ts`.

**5. Start the app:**
```bash
cd mertcanprojeöğrenci
npm install
npx expo start
```
Scan the QR code with Expo Go. The phone and the computer must be on the same Wi-Fi network.

**6. Create the first admin account.** There is no public sign-up, so you add the first admin in the Firebase Console:
1. **Authentication → Add user:** use `IDNUMBER@ogrenci.local` as the email (example: `12345678901@ogrenci.local`) and a password of at least 6 characters.
2. Copy the **UID** of the new user.
3. In **Firestore**, add a document to the `users` collection with that UID as its ID. Fields: `role` = `admin`, `fullName`, `email`, `phone`, `tc`, `profilePhoto` (may be empty).

You can now log in with the ID number and password and create the other accounts in the app.

**7. Email service (optional).** To send password setup links, upload the `web/` folder to a server with PHP and fill in the Firebase values and Gmail **app password** in `web/config.php`. Never commit this file with real values.

### Common problems
| Problem | Solution |
|---|---|
| "TC kimlik numarası veya şifre hatalı" (wrong ID or password) | Check that the email in step 6 has the form `ID@ogrenci.local`. |
| "Kullanıcı profili bulunamadı" (profile not found) | The document ID in the `users` collection does not match the UID. |
| "Missing or insufficient permissions" | Add a rule for that collection to `firestore.rules`. |
| The QR code does not open | Use the same Wi-Fi network or try `npx expo start --tunnel`. |

### Customizing
- **Subjects, class types and attendance types:** `src/constants/index.ts`
- **App name and icon:** `app.json` and `assets/`
- **Colors:** `src/theme/colors.ts`
- **Email text:** `web/send-email.php`
- **Password setup address:** `PASSWORD_SET_BASE_URL` and `SEND_EMAIL_URL` in `app/(admin)/create-account.tsx` and `app/(manager)/create-account.tsx`. `SITE_URL` in `web/config.php` must be the same address.

---

**Geliştirici / Developer:** Mert Can Tırık

Tüm hakları saklıdır. Bu depo portföy amacıyla paylaşılmıştır. / All rights reserved. Shared for portfolio purposes.
