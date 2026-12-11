import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { getFirestore, doc, setDoc, deleteDoc, getDocs, collection, Timestamp } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'BURAYA_FIREBASE_APIKEY',
  authDomain: 'BURAYA_FIREBASE_PROJE_ID.firebaseapp.com',
  projectId: 'BURAYA_FIREBASE_PROJE_ID',
  storageBucket: 'BURAYA_FIREBASE_PROJE_ID.firebasestorage.app',
  messagingSenderId: 'BURAYA_FIREBASE_MESSAGINGSENDERID',
  appId: 'BURAYA_FIREBASE_APPID',
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const DEMO_PASSWORD = 'BURAYA_DEMO_SIFRESI';

const accounts = [
  {
    tc: '10000000001',
    role: 'admin',
    fullName: 'Admin Demo',
    phone: '0500 000 0001',
    address: 'Demo Adres 1',
  },
  {
    tc: '10000000002',
    role: 'manager',
    fullName: 'Yonetici Demo',
    phone: '0500 000 0002',
    address: 'Demo Adres 2',
    schoolId: '',
  },
  {
    tc: '10000000003',
    role: 'teacher',
    fullName: 'Ogretmen Demo',
    phone: '0500 000 0003',
    address: 'Demo Adres 3',
    brans: 'matematik',
    schoolIds: [],
    classIds: [],
  },
  {
    tc: '10000000004',
    role: 'hoca',
    fullName: 'Hoca Demo',
    phone: '0500 000 0004',
    address: 'Demo Adres 4',
    seviye: 'orta',
    schoolId: '',
    classIds: [],
  },
  {
    tc: '10000000006',
    role: 'student',
    fullName: 'Ogrenci Demo',
    phone: '0500 000 0006',
    address: 'Demo Adres 6',
    yas: 15,
    schoolId: '',
    classIds: [],
  },
  {
    tc: '10000000005',
    role: 'parent',
    fullName: 'Veli Demo',
    phone: '0500 000 0005',
    address: 'Demo Adres 5',
    schoolId: '',
    classIds: [],
  },
];

async function clearFirestore() {
  console.log('Firestore temizleniyor...');

  const usersSnap = await getDocs(collection(db, 'users'));
  for (const d of usersSnap.docs) {
    await deleteDoc(doc(db, 'users', d.id));
  }
  console.log(`  ${usersSnap.size} kullanici silindi`);

  const tokensSnap = await getDocs(collection(db, 'passwordTokens'));
  for (const d of tokensSnap.docs) {
    await deleteDoc(doc(db, 'passwordTokens', d.id));
  }
  console.log(`  ${tokensSnap.size} token silindi`);
}

async function createAccounts() {
  console.log('\nDemo hesaplar olusturuluyor...\n');

  let studentUid = '';

  for (const acc of accounts) {
    const email = `${acc.tc}@ogrenci.local`;
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, DEMO_PASSWORD);
      const uid = cred.user.uid;

      if (acc.role === 'student') {
        studentUid = uid;
      }

      const userData = {
        role: acc.role,
        fullName: acc.fullName,
        email,
        contactEmail: '',
        tc: acc.tc,
        phone: acc.phone,
        address: acc.address,
        profilePhoto: '',
        createdAt: Timestamp.now(),
      };

      if (acc.yas !== undefined) userData.yas = acc.yas;
      if (acc.schoolId !== undefined) userData.schoolId = acc.schoolId;
      if (acc.schoolIds !== undefined) userData.schoolIds = acc.schoolIds;
      if (acc.classIds !== undefined) userData.classIds = acc.classIds;
      if (acc.brans !== undefined) userData.brans = acc.brans;
      if (acc.seviye !== undefined) userData.seviye = acc.seviye;

      if (acc.role === 'parent' && studentUid) {
        userData.parentId = studentUid;
      }

      await setDoc(doc(db, 'users', uid), userData);
      await signOut(auth);
      console.log(`  ${acc.role.padEnd(8)} -> TC: ${acc.tc}  Sifre: ${DEMO_PASSWORD}`);
    } catch (e) {
      console.log(`  HATA (${acc.role}): ${e.message}`);
    }
  }
}

async function main() {
  try {
    await createAccounts();

    console.log('\n========== DEMO HESAPLARI ==========');
    console.log('Tum hesaplarin sifresi: BURAYA_DEMO_SIFRESI');
    console.log('');
    console.log('Admin:     TC: 10000000001');
    console.log('Yonetici:  TC: 10000000002');
    console.log('Ogretmen:  TC: 10000000003');
    console.log('Hoca:      TC: 10000000004');
    console.log('Veli:      TC: 10000000005');
    console.log('Ogrenci:   TC: 10000000006');
    console.log('====================================\n');

    process.exit(0);
  } catch (e) {
    console.error('Hata:', e.message);
    process.exit(1);
  }
}

main();
