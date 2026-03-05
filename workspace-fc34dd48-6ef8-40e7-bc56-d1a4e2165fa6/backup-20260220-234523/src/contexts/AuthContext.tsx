'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { 
  User, 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  signOut as firebaseSignOut,
  Auth
} from 'firebase/auth';
import { mibroAuth, maiKolAuth, maiGoogleCpasAuth, maiFbCpasAuth } from '@/lib/firebase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribers: (() => void)[] = [];
    const authInstances: Auth[] = [];

    if (mibroAuth) {
      authInstances.push(mibroAuth);
    }

    if (maiKolAuth) {
      authInstances.push(maiKolAuth);
    }

    if (maiGoogleCpasAuth) {
      authInstances.push(maiGoogleCpasAuth);
    }

    if (maiFbCpasAuth) {
      authInstances.push(maiFbCpasAuth);
    }

    let authCount = authInstances.length;
    let completedAuthCount = 0;

    if (authInstances.length === 0) {
      setLoading(false);
      return;
    }

    authInstances.forEach((auth, index) => {
      const unsubscribe = onAuthStateChanged(auth, (authUser) => {
        if (index === 0) {
          setUser(authUser);
          console.log('Primary auth state:', authUser?.email);
        }
        
        completedAuthCount++;
        if (completedAuthCount >= authCount) {
          setLoading(false);
        }
      });
      unsubscribers.push(unsubscribe);
    });

    return () => {
      unsubscribers.forEach(unsubscribe => unsubscribe());
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const authInstances: Auth[] = [
      mibroAuth, 
      maiKolAuth, 
      maiGoogleCpasAuth,
      maiFbCpasAuth
    ].filter((auth): auth is Auth => auth !== null);

    if (authInstances.length === 0) {
      return { success: false, error: 'Firebase 配置缺失' };
    }

    try {
      const results = await Promise.allSettled(
        authInstances.map(auth => signInWithEmailAndPassword(auth, email, password))
      );

      const mibroResult = results[0];
      if (mibroResult && mibroResult.status === 'fulfilled') {
        console.log('Mibro login success:', mibroResult.value.user.email);
        setUser(mibroResult.value.user);
      } else if (mibroResult) {
        console.log('Mibro login failed:', mibroResult.reason);
      }

      const allRejected = results.every(r => r.status === 'rejected');
      if (allRejected) {
        const firstError = results[0] as PromiseRejectedResult;
        const errorMessage = firstError.reason instanceof Error ? firstError.reason.message : '登录失败，请重试';
        if (errorMessage.includes('auth/invalid-credential')) {
          return { success: false, error: '邮箱或密码错误' };
        }
        if (errorMessage.includes('auth/user-not-found')) {
          return { success: false, error: '用户不存在' };
        }
        if (errorMessage.includes('auth/wrong-password')) {
          return { success: false, error: '密码错误' };
        }
        return { success: false, error: errorMessage };
      }

      return { success: true };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '登录失败，请重试';
      return { success: false, error: errorMessage };
    }
  };

  const signOut = async () => {
    const authInstances: Auth[] = [
      mibroAuth, 
      maiKolAuth, 
      maiGoogleCpasAuth,
      maiFbCpasAuth
    ].filter((auth): auth is Auth => auth !== null);
    
    try {
      await Promise.all(
        authInstances.map(auth => firebaseSignOut(auth))
      );
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
