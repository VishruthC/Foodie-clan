import firebase from "firebase/compat/app";
import "firebase/compat/auth";
import "firebase/compat/firestore";

// TODO: Replace with your actual Firebase project configuration
// You can find this in Firebase Console -> Project Settings -> General -> Your apps
const firebaseConfig = {
  apiKey: "AIzaSyCKkeVEMKVouba5sP8g11RTnR_YEzz3ZAA",
  authDomain: "foodie-clan-82492.firebaseapp.com",
  projectId: "foodie-clan-82492",
  storageBucket: "foodie-clan-82492.firebasestorage.app",
  messagingSenderId: "580730670157",
  appId: "1:580730670157:web:8fa89bb3200fe09a352004"
};

// Initialize Firebase
// Use existing app if available (prevents initialization errors during hot reload)
const app = !firebase.apps.length ? firebase.initializeApp(firebaseConfig) : firebase.app();

export const auth = app.auth();
export const db = app.firestore();
export default app;