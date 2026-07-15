// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics } from 'firebase/analytics';

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyAupT8a3UT5hCsemU_A7nP2WbZNlE0w2hI",
    authDomain: "financialplanner-29441.firebaseapp.com",
    projectId: "financialplanner-29441",
    storageBucket: "financialplanner-29441.firebasestorage.app",
    messagingSenderId: "1040173921078",
    appId: "1:1040173921078:web:c19f43842ee92ed785b997",
    measurementId: "G-CRBTGTX06Q"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const analytics = getAnalytics(app);

export default app;

