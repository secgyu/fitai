import { getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCej8SkQAk1jVxwW6VpxyhTx8zCniEOYlg",
  authDomain: "fitai-bd298.firebaseapp.com",
  projectId: "fitai-bd298",
  storageBucket: "fitai-bd298.firebasestorage.app",
  messagingSenderId: "63865852040",
  appId: "1:63865852040:web:e773bb0bdfd1809c3c4f3d",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;
