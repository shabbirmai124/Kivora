"use client";

import { getApp, getApps, initializeApp } from "firebase/app";
import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  browserSessionPersistence,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  indexedDBLocalPersistence,
  inMemoryPersistence,
  initializeAuth,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type Auth,
} from "firebase/auth";
import firebaseConfig from "../../../../firebase-applet-config.json";

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

function createClientAuth(): Auth {
  if (typeof window === "undefined") {
    return getAuth(app);
  }
  try {
    return initializeAuth(app, {
      persistence: [
        indexedDBLocalPersistence,
        browserLocalPersistence,
        browserSessionPersistence,
        inMemoryPersistence,
      ],
      popupRedirectResolver: browserPopupRedirectResolver,
    });
  } catch {
    return getAuth(app);
  }
}

export const auth = createClientAuth();
export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.addScope("email");
googleAuthProvider.addScope("profile");
googleAuthProvider.setCustomParameters({ prompt: "select_account" });

export function isEmbeddedIframe(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export const signInWithGoogle = () => signInWithPopup(auth, googleAuthProvider, browserPopupRedirectResolver);
export const signInWithGoogleRedirect = () =>
  signInWithRedirect(auth, googleAuthProvider, browserPopupRedirectResolver);
export const readGoogleRedirectResult = () => getRedirectResult(auth, browserPopupRedirectResolver);
export const firebaseSignOut = () => signOut(auth);
