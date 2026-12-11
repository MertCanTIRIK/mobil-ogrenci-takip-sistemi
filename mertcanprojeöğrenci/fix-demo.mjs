import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { getFirestore, doc, setDoc, updateDoc, Timestamp } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'BURAYA_FIREBASE_APIKEY',
  authDomain: 'BURAYA_FIREBASE_PROJE_ID.firebaseapp.com',
  databaseURL: 'https://BURAYA_FIREBASE_PROJE_ID-default-rtdb.firebaseio.com',
  projectId: 'BURAYA_FIREBASE_PROJE_ID',
  storageBucket: 'BURAYA_FIREBASE_PROJE_ID.firebasestorage.app',
  messagingSenderId: 'BURAYA_FIREBASE_MESSAGINGSENDERID',
  appId: 'BURAYA_FIREBASE_APPID',
  measurementId: 'BURAYA_FIREBASE_MEASUREMENT_ID',
};

const app = initializeApp(firebaseConfig);
const authInstance = getAuth(app);
const db = getFirestore(app);

const SCHOOL_ID = 'demo-school-1';
const CLASS_ID = 'demo-class-1';
const now = Timestamp.now();

async function getUid(email, password) {
  const cred = await signInWithEmailAndPassword(authInstance, email, password);
  const uid = cred.user.uid;
  await signOut(authInstance);
  return uid;
}

async function fixHierarchy() {
  console.log('Hiyerarşi düzeltiliyor...\n');

  // 1. Kurum kaydını güncelle (address, phone gibi alanlar ekle)
  await setDoc(doc(db, 'schools', SCHOOL_ID), {
    name: 'Demo Kurumu',
    address: 'Ankara, Türkiye',
    phone: '0312 000 0000',
    createdAt: now,
  }, { merge: true });
  console.log('Kurum güncellendi: Demo Kurumu');

  // 2. Sınıf kaydını güncelle (teacherId eklenecek)
  console.log('Sınıf mevcut: 10-A');

  // 3. UID'leri al
  console.log('\nKullanıcı UID\'leri alınıyor...');

  const adminUid = await getUid('admin@demo.com', 'BURAYA_DEMO_SIFRESI');
  console.log('Admin UID:', adminUid);

  const teacherUid = await getUid('ogretmen@demo.com', 'BURAYA_DEMO_SIFRESI');
  console.log('Hoca UID:', teacherUid);

  const parentUid = await getUid('veli@demo.com', 'BURAYA_DEMO_SIFRESI');
  console.log('Veli UID:', parentUid);

  const studentUid = await getUid('ogrenci@demo.com', 'BURAYA_DEMO_SIFRESI');
  console.log('Öğrenci UID:', studentUid);

  // 4. Admin'i kuruma bağla
  await updateDoc(doc(db, 'users', adminUid), {
    schoolId: SCHOOL_ID,
  });
  console.log('\nAdmin kuruma bağlandı');

  // 5. Hoca kaydını teachers koleksiyonuna ekle
  await setDoc(doc(db, 'teachers', teacherUid), {
    userId: teacherUid,
    schoolId: SCHOOL_ID,
    classIds: [CLASS_ID],
    createdAt: now,
  });
  console.log('Hoca -> teachers koleksiyonuna eklendi (10-A sınıfına atandı)');

  // 6. Sınıfa hocayı bağla
  await updateDoc(doc(db, 'classes', CLASS_ID), {
    teacherId: teacherUid,
  });
  console.log('Sınıf 10-A -> hocaya bağlandı');

  // 7. Öğrenciyi veliye bağla (students koleksiyonu)
  await setDoc(doc(db, 'students', studentUid), {
    userId: studentUid,
    schoolId: SCHOOL_ID,
    classId: CLASS_ID,
    parentId: parentUid,
    createdAt: now,
  }, { merge: true });
  console.log('Öğrenci -> veliye bağlandı');

  // 8. Veli kaydını parents koleksiyonuna ekle
  await setDoc(doc(db, 'parents', parentUid), {
    userId: parentUid,
    schoolId: SCHOOL_ID,
    studentIds: [studentUid],
    createdAt: now,
  });
  console.log('Veli -> parents koleksiyonuna eklendi (öğrenciye bağlandı)');

  // 9. Veli user kaydını güncelle
  await updateDoc(doc(db, 'users', parentUid), {
    schoolId: SCHOOL_ID,
    classId: CLASS_ID,
  });
  console.log('Veli user kaydı güncellendi');

  console.log('\n========================================');
  console.log('  HİYERARŞİ TAMAMLANDI');
  console.log('========================================');
  console.log('');
  console.log('  Demo Kurumu');
  console.log('    └── 10-A Sınıfı');
  console.log('          ├── Hoca: Ayşe Hoca');
  console.log('          ├── Öğrenci:  Ali Öğrenci');
  console.log('          └── Veli:     Mehmet Veli (Ali\'nin velisi)');
  console.log('');
  console.log('  Admin: tüm kuruma erişim');
  console.log('========================================');

  process.exit(0);
}

fixHierarchy().catch((e) => {
  console.error('Hata:', e);
  process.exit(1);
});
