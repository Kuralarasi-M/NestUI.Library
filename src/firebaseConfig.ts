import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage, type Messaging } from "firebase/messaging";

// Your web app's Firebase configuration (nestlearningapp)
const firebaseConfig = {
  apiKey: "AIzaSyBE53-Yd2D60KdO27a_UnSczCzLxkeZFJ4",
  authDomain: "nestlearningapp.firebaseapp.com",
  projectId: "nestlearningapp",
  storageBucket: "nestlearningapp.firebasestorage.app",
  messagingSenderId: "785066435366",
  appId: "1:785066435366:web:ae0c9b01675c6a3015d7e7",
  measurementId: "G-H9ZDYJ3YFN"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);

let messaging: Messaging | null = null;

export function getFirebaseMessaging(): Messaging | null {
  if (typeof window !== "undefined" && "serviceWorker" in navigator) {
    if (!messaging) {
      try {
        messaging = getMessaging(app);
      } catch (err) {
        console.warn("[Firebase] Failed to initialize Firebase Messaging:", err);
      }
    }
  }
  return messaging;
}

export { getToken, onMessage };
