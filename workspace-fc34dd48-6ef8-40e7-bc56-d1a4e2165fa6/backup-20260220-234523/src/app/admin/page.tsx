'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { mibroRtdb } from '@/lib/firebase';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { ref, get } from 'firebase/database';

function encodeEmail(email: string): string {
  return email.replace(/[.@]/g, '_');
}

export default function AdminPage() {
  const router = useRouter();
  const { user, loading: authLoading, signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const checkAdminStatus = async (email: string): Promise<boolean> => {
    if (!mibroRtdb) return false;
    
    try {
      const adminRef = ref(mibroRtdb, `admins/${encodeEmail(email)}`);
      const snapshot = await get(adminRef);
      return snapshot.exists();
    } catch (error) {
      console.error('Error checking admin status:', error);
      return false;
    }
  };

  useEffect(() => {
    const checkAuth = async () => {
      if (authLoading) return;

      if (user?.email) {
        const isAdminUser = await checkAdminStatus(user.email);
        if (isAdminUser) {
          setIsAuthenticated(true);
        } else {
          router.replace('/');
        }
      } else {
        setCheckingAuth(false);
      }
      setCheckingAuth(false);
    };

    checkAuth();
  }, [user, authLoading, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoginLoading(true);

    const result = await signIn(email, password);
    
    if (result.success) {
      const isAdminUser = await checkAdminStatus(email);
      if (isAdminUser) {
        setIsAuthenticated(true);
      } else {
        setError('您不是管理员账号');
        setLoginLoading(false);
      }
    } else {
      setError(result.error || '登录失败');
      setLoginLoading(false);
    }
  };

  const handleBackToHome = () => {
    router.push('/');
  };

  if (authLoading || checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">加载中...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated && user) {
    return <AdminDashboard />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary mb-4 overflow-hidden">
            <Image 
              src="/ai-avatar.jpg" 
              alt="Admin" 
              width={64} 
              height={64}
              className="w-full h-full object-cover"
            />
          </div>
          <h1 className="text-2xl font-semibold text-foreground">管理员后台</h1>
          <p className="text-muted-foreground mt-2">泰国项目一部 - 管理员系统</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-border p-6">
          <h2 className="text-xl font-semibold text-foreground mb-1">管理员登录</h2>
          <p className="text-sm text-muted-foreground mb-6">
            请使用管理员账号登录
          </p>
          
          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-100">
                {error}
              </div>
            )}
            
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-foreground">邮箱地址</label>
              <input
                id="email"
                type="email"
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-10 px-3 py-2 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-background"
                required
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium text-foreground">密码</label>
              <input
                id="password"
                type="password"
                placeholder="•••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-10 px-3 py-2 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-background"
                required
              />
            </div>

            <button 
              type="submit" 
              disabled={loginLoading}
              className="w-full h-10 bg-primary text-primary-foreground rounded-lg font-medium text-sm hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {loginLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  登录中...
                </>
              ) : (
                '登录'
              )}
            </button>

            <button
              type="button"
              onClick={handleBackToHome}
              className="w-full h-10 border border-border text-foreground rounded-lg font-medium text-sm hover:bg-muted/50"
            >
              返回首页
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-muted-foreground mt-6">
          © 2026 Thailand Project Dept 1. Internal Use.
        </p>
      </div>
    </div>
  );
}
