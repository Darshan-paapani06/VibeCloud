// src/firebase.js
// ─── Replace with YOUR Firebase config from console.firebase.google.com ───────
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: "AIzaSyApzPI3ibiX9arCfC0VvM-LTjssvI0Jx3o",
    authDomain: "vibecloud-8371a.firebaseapp.com",
    projectId: "vibecloud-8371a",
    storageBucket: "vibecloud-8371a.firebasestorage.app",
    messagingSenderId: "107070989256",
    appId: "1:107070989256:web:6714a931df37e318eb16fd"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

export default app;