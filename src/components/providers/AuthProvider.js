"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { getFirebaseAuth, googleProvider } from "@/lib/firebase";

const AuthContext = createContext({ user: null, email: null, loading: true });

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return undefined;
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
  }, []);

  const value = useMemo(() => {
    const auth = () => getFirebaseAuth();
    return {
      user,
      email: user?.email || null,
      loading,
      signIn: (email, password) => signInWithEmailAndPassword(auth(), email, password),
      signUp: (email, password) => createUserWithEmailAndPassword(auth(), email, password),
      signInWithGoogle: () => signInWithPopup(auth(), googleProvider),
      logout: () => signOut(auth()),
    };
  }, [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
