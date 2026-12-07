import { getLoggedInUser } from "./authServices";
import { getFirebaseMessaging, getToken, onMessage } from "../firebaseConfig";

const BACKEND_URL = import.meta.env.VITE_API_BASE_URL || "https://localhost:7062";
const AUTH_URL = `${BACKEND_URL}/api/Auth`;
const FCM_TOKEN_STORAGE_KEY = "fcm_device_token";
const FIREBASE_VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY as string | undefined;

let foregroundUnsubscribe: (() => void) | null = null;

/**
 * Returns the device FCM token from storage.
 */
export function getStoredFcmToken(): string | null {
  return localStorage.getItem(FCM_TOKEN_STORAGE_KEY);
}

/**
 * Requests browser notification permission and retrieves a real FCM registration token via Firebase Web SDK.
 */
export async function requestAndRegisterFcmToken(): Promise<string | null> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    console.log("[FCM] Push notifications are not supported by this browser.");
    return null;
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    console.log("[FCM] Notification permission was not granted:", permission);
    return null;
  }

  try {
    const messaging = getFirebaseMessaging();
    if (!messaging) return null;

    let swRegistration: ServiceWorkerRegistration | undefined;
    if ("serviceWorker" in navigator) {
      await navigator.serviceWorker.register("/firebase-messaging-sw.js");
      swRegistration = await navigator.serviceWorker.ready;
    }

    const token = await getToken(messaging, {
      ...(FIREBASE_VAPID_KEY ? { vapidKey: FIREBASE_VAPID_KEY } : {}),
      serviceWorkerRegistration: swRegistration,
    });

    if (token) {
      localStorage.setItem(FCM_TOKEN_STORAGE_KEY, token);
      return token;
    }
  } catch (err) {
    console.warn("[FCM] Could not get FCM registration token from Firebase SDK:", err);
  }

  return getStoredFcmToken();
}

/**
 * Listens for foreground FCM messages and displays them via ServiceWorkerRegistration.showNotification
 * (supported on both Desktop Chrome and Android Mobile Chrome).
 */
export function initForegroundFcmListener(): () => void {
  if (foregroundUnsubscribe) {
    return foregroundUnsubscribe;
  }

  const messaging = getFirebaseMessaging();
  if (!messaging) {
    return () => {};
  }

  foregroundUnsubscribe = onMessage(messaging, async (payload) => {
    window.dispatchEvent(new CustomEvent("fcm-notification-received", { detail: payload }));

    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission !== "granted") return;

    const title = payload?.notification?.title || "NestLearning Notification";
    const body = payload?.notification?.body || "";

    try {
      if ("serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.ready;
        await reg.showNotification(title, {
          body,
          icon: "/favicon-novamind.png",
        });
        return;
      }
      new Notification(title, { body, icon: "/favicon-novamind.png" });
    } catch (err) {
      console.warn("[FCM] Could not display foreground notification:", err);
    }
  });

  return foregroundUnsubscribe;
}

/**
 * Requests browser notification permission and syncs FCM token to backend only if authenticated and granted.
 * Called after login succeeds.
 */
export async function syncFcmToken(
  userId: string,
  token?: string,
  authTokenOverride?: string
): Promise<boolean> {
  const authToken = authTokenOverride || getLoggedInUser()?.token || "";
  if (!authToken) {
    console.log("[FCM] Skipping FCM token sync: user is not authenticated yet.");
    return false;
  }

  let fcmToken = token;
  if (!fcmToken) {
    fcmToken = (await requestAndRegisterFcmToken()) || undefined;
  }

  if (!fcmToken) {
    console.log("[FCM] No valid registration token available to sync.");
    return false;
  }

  try {
    const response = await fetch(`${AUTH_URL}/FCMToken`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        userId,
        fcmToken,
      }),
    });

    return response.ok;
  } catch (err) {
    console.warn("[FCM] Failed to sync FCM token to backend:", err);
    return false;
  }
}

/**
 * Deactivates/removes the FCM token from the backend when the user logs out.
 */
export async function removeFcmToken(userId: string): Promise<boolean> {
  const fcmToken = getStoredFcmToken();
  const user = getLoggedInUser();
  const authToken = user?.token || "";

  if (!authToken) {
    localStorage.removeItem(FCM_TOKEN_STORAGE_KEY);
    return false;
  }

  try {
    const response = await fetch(`${AUTH_URL}/RemoveFCMToken`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        userId,
        fcmToken: fcmToken || null,
      }),
    });

    localStorage.removeItem(FCM_TOKEN_STORAGE_KEY);
    return response.ok;
  } catch (err) {
    console.warn("[FCM] Failed to remove FCM token on logout:", err);
    localStorage.removeItem(FCM_TOKEN_STORAGE_KEY);
    return false;
  }
}
