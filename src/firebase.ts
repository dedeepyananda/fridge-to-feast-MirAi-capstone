import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  GithubAuthProvider,
  OAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword as fbSignInWithEmail,
  createUserWithEmailAndPassword as fbCreateUserWithEmail,
  updateProfile,
  signInAnonymously,
  signOut,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  getDocs,
  collection,
  onSnapshot,
  query,
  where,
  deleteDoc,
} from "firebase/firestore";
import { getAnalytics, isSupported as isAnalyticsSupported } from "firebase/analytics";

// User-provided Firebase configuration
export const firebaseConfig = {
  apiKey: "AIzaSyDJ3GWkcmfEpYMfQ5e4bqM1eJBwAczpoQ4",
  authDomain: "fridge-to-food.firebaseapp.com",
  projectId: "fridge-to-food",
  storageBucket: "fridge-to-food.firebasestorage.app",
  messagingSenderId: "697659310271",
  appId: "1:697659310271:web:0ea9ec2aff9083d2dec60a",
  measurementId: "G-65EN8BRX5Q",
};

// Initialize Firebase App singleton
export const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Initialize Auth & Providers
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

// Initialize Firestore Database
export const db = getFirestore(app);

// Initialize Analytics conditionally
export let analytics: ReturnType<typeof getAnalytics> | null = null;
if (typeof window !== "undefined") {
  isAnalyticsSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  });
}

// Error Handling Definition
export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path,
  };
  console.warn("Firestore Operation Notice: ", JSON.stringify(errInfo));
  return errInfo;
}

// Auth Helper Functions
export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error: any) {
    const errorCode = error?.code || "";
    if (errorCode === "auth/unauthorized-domain") {
      const currentHost = typeof window !== "undefined" ? window.location.hostname : "current domain";
      console.warn(
        `Firebase Notice: Domain '${currentHost}' is not in your Firebase Console Authorized Domains list yet. (Console -> Authentication -> Settings -> Authorized domains)`
      );
    } else {
      console.warn("Google Sign-In Notice:", error);
    }
    throw error;
  }
};

export const signInWithEmailPassword = async (email: string, pass: string) => {
  try {
    const result = await fbSignInWithEmail(auth, email, pass);
    return result.user;
  } catch (error: any) {
    console.warn("Email Sign-In Notice:", error);
    throw error;
  }
};

export const signUpWithEmailPassword = async (email: string, pass: string, displayName?: string) => {
  try {
    const result = await fbCreateUserWithEmail(auth, email, pass);
    if (displayName && result.user) {
      await updateProfile(result.user, { displayName });
    }
    return result.user;
  } catch (error: any) {
    console.warn("Email Sign-Up Notice:", error);
    throw error;
  }
};

export const signInWithGithub = async () => {
  try {
    const provider = new GithubAuthProvider();
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (error: any) {
    console.warn("GitHub Sign-In Notice:", error);
    throw error;
  }
};

export const signInWithApple = async () => {
  try {
    const provider = new OAuthProvider("apple.com");
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (error: any) {
    console.warn("Apple Sign-In Notice:", error);
    throw error;
  }
};

export const signInGuest = async () => {
  try {
    const result = await signInAnonymously(auth);
    return result.user;
  } catch (error) {
    console.warn("Anonymous Sign-In Notice:", error);
    throw error;
  }
};

export const logOut = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.warn("Sign Out Notice:", error);
    throw error;
  }
};

