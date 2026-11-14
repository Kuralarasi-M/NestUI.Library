// Scripts for firebase messaging service worker
importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js");

const firebaseConfig = {
  apiKey: "AIzaSyBE53-Yd2D60KdO27a_UnSczCzLxkeZFJ4",
  authDomain: "nestlearningapp.firebaseapp.com",
  projectId: "nestlearningapp",
  storageBucket: "nestlearningapp.firebasestorage.app",
  messagingSenderId: "785066435366",
  appId: "1:785066435366:web:ae0c9b01675c6a3015d7e7",
  measurementId: "G-H9ZDYJ3YFN"
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log("[firebase-messaging-sw.js] Received background message: ", payload);

  const notificationTitle = payload?.notification?.title || "NestBook Notification";
  const notificationOptions = {
    body: payload?.notification?.body || "",
    icon: "/favicon-novamind.png",
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
