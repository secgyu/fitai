import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: 'AIzaSyCej8SkQAk1jVxwW6VpxyhTx8zCniEOYlg',
  authDomain: 'fitai-bd298.firebaseapp.com',
  projectId: 'fitai-bd298',
  storageBucket: 'fitai-bd298.firebasestorage.app',
  messagingSenderId: '63865852040',
  appId: '1:63865852040:web:e773bb0bdfd1809c3c4f3d',
  measurementId: 'G-7LC662B5PT',
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;
