import { getLoggedInUser } from "./authServices";
import { getFirebaseMessaging, getToken, onMessage } from "../firebaseConfig";

const BACKEND_URL = import.meta.env.VITE_API_BASE_URL || "https://localhost:7062";
const AUTH_URL = `${BACKEND_URL}/api/Auth`;
const FCM_TOKEN_STORAGE_KEY = "fcm_device_token";
const FIREBASE_VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY as string | undefined;

let foregroundUnsubscribe: (() => void) | null = null;

export interface PushSyncResult {
  ok: boolean;
  reason?: string;
}

/**
 * Returns the device FCM token from storage.
 */
export function getStoredFcmToken(): string | null {
  return localStorage.getItem(FCM_TOKEN_STORAGE_KEY);
}

/**
 * Returns true if browser notification permission is granted and a token is already stored.
 */
export function isPushNotificationReady(): boolean {
  if (typeof window === "undefined" || !("Notification" in window)) return false;
  return Notification.permission === "granted" && Boolean(getStoredFcmToken());
}

/**
 * Checks whether the current browser/origin supports Web Push (e.g., Mobile Chrome requires HTTPS).
 */
export function getPushSupportCheck(): { supported: boolean; reason?: string } {
  if (typeof window === "undefined") {
    return { supported: false, reason: "Push notifications are unavailable outside a browser." };
  }
  if (!window.isSecureContext) {
    return {
      supported: false,
      reason: "Mobile Chrome requires HTTPS (or localhost) for push notifications. Plain HTTP URLs cannot register Service Workers.",
    };
  }
  if (!("Notification" in window) || !("serviceWorker" in navigator) || !("PushManager" in window)) {
    return {
      supported: false,
      reason: "Push notifications are not supported in this browser. On iPhone/iPad, use Safari -> Share -> Add to Home Screen.",
    };
  }
  if (Notification.permission === "denied") {
    return {
      supported: false,
      reason: "Notifications are blocked in Chrome Site Settings. Tap the site icon in the address bar -> Permissions -> Notifications -> Allow.",
    };
  }
  return { supported: true };
}

/**
 * Requests browser notification permission and retrieves a real FCM registration token via Firebase Web SDK.
 */
export async function requestAndRegisterFcmToken(): Promise<{ token: string | null; reason?: string }> {
  const support = getPushSupportCheck();
  if (!support.supported) {
    console.log("[FCM]", support.reason);
    return { token: null, reason: support.reason };
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    const reason =
      permission === "denied"
        ? "Notifications were blocked. Enable them in Chrome Site Settings to receive alerts."
        : "Notification permission prompt was dismissed.";
    console.log("[FCM]", reason);
    return { token: null, reason };
  }

  try {
    const messaging = getFirebaseMessaging();
    if (!messaging) {
      return { token: null, reason: "Firebase Messaging could not initialize in this browser." };
    }

    await navigator.serviceWorker.register("/firebase-messaging-sw.js");
    const swRegistration = await navigator.serviceWorker.ready;

    const token = await getToken(messaging, {
      ...(FIREBASE_VAPID_KEY ? { vapidKey: FIREBASE_VAPID_KEY } : {}),
      serviceWorkerRegistration: swRegistration,
    });

    if (token) {
      localStorage.setItem(FCM_TOKEN_STORAGE_KEY, token);
      return { token };
    }
    return { token: null, reason: "FCM returned an empty registration token." };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn("[FCM] Could not get FCM registration token from Firebase SDK:", err);
    const cached = getStoredFcmToken();
    return cached
      ? { token: cached }
      : { token: null, reason: `Could not register push subscription: ${message}` };
  }
}

/**
 * Listens for foreground FCM messages and displays them via ServiceWorkerRegistration.showNotification
 * (supported on both Desktop Chrome and Android Mobile Chrome) and dispatches a UI event for an in-app toast.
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
    const title = payload?.notification?.title || payload?.data?.title || "🎉 NestLearning Notification";
    const body = payload?.notification?.body || payload?.data?.body || "";

    window.dispatchEvent(
      new CustomEvent("fcm-notification-received", {
        detail: { title, body, payload },
      })
    );

    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission !== "granted") return;

    try {
      if ("serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.ready;
        await reg.showNotification(title, {
          body,
          icon: "/favicon-novamind.png",
          badge: "/favicon-novamind.png",
          data: { url: "/notifications" },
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
 * Requests permission (call from a direct button tap on Mobile Chrome if needed) and saves the FCM token to the backend.
 */
export async function enablePushNotifications(
  userId: string,
  token?: string,
  authTokenOverride?: string
): Promise<PushSyncResult> {
  const authToken = authTokenOverride || getLoggedInUser()?.token || "";
  if (!authToken) {
    return { ok: false, reason: "You must be logged in first." };
  }

  let fcmToken = token;
  if (!fcmToken) {
    const res = await requestAndRegisterFcmToken();
    fcmToken = res.token || undefined;
    if (!fcmToken) {
      return { ok: false, reason: res.reason || "Failed to obtain push token." };
    }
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

    if (!response.ok) {
      return { ok: false, reason: `Server returned ${response.status} while saving push token.` };
    }
    window.dispatchEvent(new Event("fcm-token-synced"));
    return { ok: true };
  } catch (err) {
    console.warn("[FCM] Failed to sync FCM token to backend:", err);
    return { ok: false, reason: "Network error while saving push token." };
  }
}

/**
 * Backward-compatible wrapper returning boolean.
 */
export async function syncFcmToken(
  userId: string,
  token?: string,
  authTokenOverride?: string
): Promise<boolean> {
  const result = await enablePushNotifications(userId, token, authTokenOverride);
  return result.ok;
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
