import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { getFirestore, doc, setDoc, Timestamp } from 'firebase/firestore';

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

const now = Timestamp.now();

async function createDemoData() {
  console.log('Demo verileri oluşturuluyor...\n');

  // 1. Kurum oluştur
  const schoolId = 'demo-school-1';
  await setDoc(doc(db, 'schools', schoolId), {
    name: 'Demo Kurumu',
    createdAt: now,
  });
  console.log('Kurum oluşturuldu: Demo Kurumu');

  // 2. Sınıf oluştur
  const classId = 'demo-class-1';
  await setDoc(doc(db, 'classes', classId), {
    schoolId,
    name: '10-A',
    grade: '10',
    createdAt: now,
  });
  console.log('Sınıf oluşturuldu: 10-A');

  // 3. Admin hesabı
  try {
    const adminCred = await createUserWithEmailAndPassword(authInstance, 'admin@demo.com', 'BURAYA_DEMO_SIFRESI');
    await setDoc(doc(db, 'users', adminCred.user.uid), {
      schoolId: '',
      classId: '',
      role: 'admin',
      fullName: 'Admin Kullanıcı',
      email: 'admin@demo.com',
      phone: '0500 000 0001',
      profilePhoto: '',
      createdAt: now,
    });
    await signOut(authInstance);
    console.log('Admin oluşturuldu: admin@demo.com / BURAYA_DEMO_SIFRESI');
  } catch (e) {
    console.log('Admin hatası:', e.message);
  }

  // 4. Hoca hesabı
  try {
    const teacherCred = await createUserWithEmailAndPassword(authInstance, 'ogretmen@demo.com', 'BURAYA_DEMO_SIFRESI');
    await setDoc(doc(db, 'users', teacherCred.user.uid), {
      schoolId,
      classId,
      role: 'teacher',
      fullName: 'Ayşe Hoca',
      email: 'ogretmen@demo.com',
      phone: '0500 000 0002',
      profilePhoto: '',
      createdAt: now,
    });
    await signOut(authInstance);
    console.log('Hoca oluşturuldu: ogretmen@demo.com / BURAYA_DEMO_SIFRESI');
  } catch (e) {
    console.log('Hoca hatası:', e.message);
  }

  // 5. Veli hesabı
  try {
    const parentCred = await createUserWithEmailAndPassword(authInstance, 'veli@demo.com', 'BURAYA_DEMO_SIFRESI');
    await setDoc(doc(db, 'users', parentCred.user.uid), {
      schoolId,
      classId,
      role: 'parent',
      fullName: 'Mehmet Veli',
      email: 'veli@demo.com',
      phone: '0500 000 0003',
      profilePhoto: '',
      createdAt: now,
    });
    await signOut(authInstance);
    console.log('Veli oluşturuldu: veli@demo.com / BURAYA_DEMO_SIFRESI');
  } catch (e) {
    console.log('Veli hatası:', e.message);
  }

  // 6. Öğrenci hesabı
  try {
    const studentCred = await createUserWithEmailAndPassword(authInstance, 'ogrenci@demo.com', 'BURAYA_DEMO_SIFRESI');
    await setDoc(doc(db, 'users', studentCred.user.uid), {
      schoolId,
      classId,
      role: 'student',
      fullName: 'Ali Öğrenci',
      email: 'ogrenci@demo.com',
      phone: '0500 000 0004',
      profilePhoto: '',
      createdAt: now,
    });
    await setDoc(doc(db, 'students', studentCred.user.uid), {
      userId: studentCred.user.uid,
      schoolId,
      classId,
      parentId: '',
      createdAt: now,
    });
    await signOut(authInstance);
    console.log('Öğrenci oluşturuldu: ogrenci@demo.com / BURAYA_DEMO_SIFRESI');
  } catch (e) {
    console.log('Öğrenci hatası:', e.message);
  }

  console.log('\n--- DEMO HESAPLARI ---');
  console.log('Admin:     admin@demo.com     / BURAYA_DEMO_SIFRESI');
  console.log('Hoca:  ogretmen@demo.com  / BURAYA_DEMO_SIFRESI');
  console.log('Veli:      veli@demo.com      / BURAYA_DEMO_SIFRESI');
  console.log('Öğrenci:   ogrenci@demo.com   / BURAYA_DEMO_SIFRESI');
  console.log('---------------------');
  console.log('Tamamlandı!');

  process.exit(0);
}

createDemoData().catch((e) => {
  console.error('Hata:', e);
  process.exit(1);
});
