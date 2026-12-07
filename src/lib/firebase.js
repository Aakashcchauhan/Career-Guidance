"use client";

import { getApps, initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// Same Firebase project as the old site. Only the API key comes from env.
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: "career-roadmap-66ef0.firebaseapp.com",
  projectId: "career-roadmap-66ef0",
  storageBucket: "career-roadmap-66ef0.appspot.com",
  messagingSenderId: "560136936983",
  appId: "1:560136936983:web:10825db0b4b423b7634652",
};

/** False when the deploy has no Firebase key — sign-in is then disabled instead of crashing the app. */
export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey);

let authInstance = null;

export function getFirebaseAuth() {
  if (typeof window === "undefined" || !isFirebaseConfigured) return null;
  if (!authInstance) {
    try {
      const app = getApps()[0] || initializeApp(firebaseConfig);
      authInstance = getAuth(app);
    } catch (err) {
      console.error("[firebase] could not initialise auth:", err?.code || err);
      return null;
    }
  }
  return authInstance;
}

/** Same shape as a Firebase error so authErrorMessage() can explain it. */
export function notConfiguredError() {
  const err = new Error("Firebase is not configured");
  err.code = "auth/invalid-api-key";
  return err;
}

export const googleProvider = new GoogleAuthProvider();

/** Turn Firebase error codes into short, human messages. */
export function authErrorMessage(error) {
  const code = error?.code || "";
  const map = {
    "auth/invalid-credential": "That email and password don't match. Try again.",
    "auth/wrong-password": "That email and password don't match. Try again.",
    "auth/user-not-found": "There's no account with that email. Create one instead.",
    "auth/email-already-in-use": "An account with that email already exists. Sign in instead.",
    "auth/weak-password": "Use at least 6 characters for your password.",
    "auth/invalid-email": "That email address doesn't look right.",
    "auth/too-many-requests": "Too many attempts. Wait a minute and try again.",
    "auth/popup-closed-by-user": "The Google window was closed before signing in.",
    "auth/network-request-failed": "Couldn't reach the server. Check your connection.",
    "auth/invalid-api-key": "Sign-in isn't configured yet (missing Firebase API key).",
  };
  return map[code] || "Something went wrong signing you in. Try again.";
}
