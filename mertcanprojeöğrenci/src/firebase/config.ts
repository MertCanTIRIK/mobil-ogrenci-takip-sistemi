import { initializeApp } from 'firebase/app';
//@ts-expect-error - getReactNativePersistence exists at runtime in RN environment
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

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

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
