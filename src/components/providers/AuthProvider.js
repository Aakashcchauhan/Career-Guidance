"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { getFirebaseAuth, googleProvider, isFirebaseConfigured, notConfiguredError } from "@/lib/firebase";

const AuthContext = createContext({ user: null, email: null, loading: true });

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // Without a Firebase key there's nothing to wait for: everyone is signed out.
  const [loading, setLoading] = useState(isFirebaseConfigured);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      // Key present but init failed: stop waiting so pages don't hang.
      if (isFirebaseConfigured) queueMicrotask(() => setLoading(false));
      return undefined;
    }
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
  }, []);

  const value = useMemo(() => {
    const auth = () => {
      const a = getFirebaseAuth();
      if (!a) throw notConfiguredError();
      return a;
    };
    return {
      user,
      email: user?.email || null,
      loading,
      signIn: async (email, password) => signInWithEmailAndPassword(auth(), email, password),
      signUp: async (email, password) => createUserWithEmailAndPassword(auth(), email, password),
      signInWithGoogle: async () => signInWithPopup(auth(), googleProvider),
      logout: async () => (getFirebaseAuth() ? signOut(getFirebaseAuth()) : undefined),
    };
  }, [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
