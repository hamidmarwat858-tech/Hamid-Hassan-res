import React, {createContext, useContext, useEffect, useState} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import {doc, getDoc} from 'firebase/firestore';
import {auth, db, googleProvider} from '../firebase';

const BOOTSTRAP_ADMIN_EMAIL = 'hamidmarwat858@gmail.com';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({children}: {children: React.ReactNode}) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (current) => {
      setUser(current);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    let active = true;
    if (!user || !user.emailVerified) {
      setIsAdmin(false);
      return;
    }

    if (user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL) {
      setIsAdmin(true);
      return;
    }

    getDoc(doc(db, 'admins', user.uid))
      .then((snap) => {
        if (active) setIsAdmin(snap.exists());
      })
      .catch(() => {
        if (active) setIsAdmin(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
  };

  return (
    <AuthContext.Provider value={{user, authReady, isAdmin, signInWithGoogle, signOut}}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
