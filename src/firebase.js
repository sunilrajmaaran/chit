import { initializeApp } from "firebase/app";
import { getFirestore, collection, doc, setDoc, deleteDoc, onSnapshot } from "firebase/firestore";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDlJ5gKHN2NqCe0soyl0WZznbrWBYIXpY4",
  authDomain: "chit2500-44ff8.firebaseapp.com",
  projectId: "chit2500-44ff8",
  storageBucket: "chit2500-44ff8.firebasestorage.app",
  messagingSenderId: "32803005479",
  appId: "1:32803005479:web:e25c0c913dce913ff29a02"
};

const firebaseApp = initializeApp(firebaseConfig);
export const db = getFirestore(firebaseApp);
export const auth = getAuth(firebaseApp);
export { collection, doc, setDoc, deleteDoc, onSnapshot, signInWithEmailAndPassword, signOut, onAuthStateChanged };
