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

  // If payload already includes `notification`, Firebase SW automatically displays it.
  // Only manually call showNotification for data-only payloads to avoid duplicates on Mobile Chrome.
  if (payload?.notification) {
    return;
  }

  const notificationTitle = payload?.data?.title || "NestLearning Notification";
  const notificationOptions = {
    body: payload?.data?.body || "",
    icon: "/favicon-novamind.png",
    badge: "/favicon-novamind.png",
    data: { url: "/notifications" },
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification?.data?.url || "/notifications";

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ("focus" in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
