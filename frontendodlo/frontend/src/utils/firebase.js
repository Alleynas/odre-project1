// firebase.js (utils folder mein)
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAtf1aC3SfAD2J3wg97UJonP5vVVuIv8LE",
  authDomain: "odre-3280e.firebaseapp.com",
  projectId: "odre-3280e",
  storageBucket: "odre-3280e.firebasestorage.app",
  messagingSenderId: "1070418670790",
  appId: "1:1070418670790:web:ba79ba4919dba4f92f93c7",
  measurementId: "G-15D9NR7HFQ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();