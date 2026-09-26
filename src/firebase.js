import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDSiy3bxQRVgehBoMv34Yd3LD56YAyVOsE",
  authDomain: "mardelprops.firebaseapp.com",
  projectId: "mardelprops",
  storageBucket: "mardelprops.firebasestorage.app",
  messagingSenderId: "97601783466",
  appId: "1:97601783466:web:26869c9c74d535b79bf2d3",
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
export default app;
