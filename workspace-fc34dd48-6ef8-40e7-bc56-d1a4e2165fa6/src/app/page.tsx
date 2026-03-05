'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Loader2 } from 'lucide-react';
import { BrandSelector } from '@/components/auth/BrandSelector';
import { Dashboard } from '@/components/dashboard/Dashboard';
import { AccountApplicationDialog } from '@/components/auth/AccountApplicationDialog';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { User } from 'firebase/auth';

type AppStep = 'login' | 'select' | 'dashboard';

function AppContent() {
  const { user, loading: authLoading, signOut } = useAuth();
  const [step, setStep] = useState<AppStep>('login');
  const [selectedBrand, setSelectedBrand] = useState<string>('');
  const [selectedChannel, setSelectedChannel] = useState<string>('');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const brand = localStorage.getItem('ad_dashboard_brand') || '';
    const channel = localStorage.getItem('ad_dashboard_channel') || '';

    if (brand && channel) {
      setSelectedBrand(brand);
      setSelectedChannel(channel);
    }

    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!authLoading) {
      if (user) {
        const brand = localStorage.getItem('ad_dashboard_brand') || '';
        const channel = localStorage.getItem('ad_dashboard_channel') || '';
        
        if (brand && channel) {
          setStep('dashboard');
        } else {
          setStep('select');
        }
      } else {
        setStep('login');
      }
    }
  }, [user, authLoading]);

  const handleBrandSelect = (brandId: string, channelId: string) => {
    setSelectedBrand(brandId);
    setSelectedChannel(channelId);
    localStorage.setItem('ad_dashboard_brand', brandId);
    localStorage.setItem('ad_dashboard_channel', channelId);
    setStep('dashboard');
  };

  const handleBackToSelect = () => {
    setStep('select');
    setSelectedBrand('');
    setSelectedChannel('');
    localStorage.removeItem('ad_dashboard_brand');
    localStorage.removeItem('ad_dashboard_channel');
  };

  const handleLogout = async () => {
    await signOut();
    setStep('login');
    setSelectedBrand('');
    setSelectedChannel('');
  };

  if (authLoading || !hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">加载中...</p>
        </div>
      </div>
    );
  }

  switch (step) {
    case 'login':
      return <LoginPage />;
    case 'select':
      return <BrandSelector onSelect={handleBrandSelect} onLogout={handleLogout} userEmail={user?.email ?? undefined} />;
    case 'dashboard':
      return (
        <Dashboard
          brandId={selectedBrand}
          channelId={selectedChannel}
          onBack={handleBackToSelect}
          onLogout={handleLogout}
          userEmail={user?.email ?? undefined}
        />
      );
    default:
      return <LoginPage />;
  }
}

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showApplicationDialog, setShowApplicationDialog] = useState(false);
  const router = useRouter();
  const { signIn } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await signIn(email, password);
    
    if (!result.success) {
      setError(result.error || '登录失败');
    }
    
    setLoading(false);
  };

  const handleSubmitApplication = async (email: string, password: string, applicant: string) => {
    try {
      const response = await fetch('/api/admin/submit-application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, applicant }),
      });
      const data = await response.json();
      return data;
    } catch (error) {
      return { success: false, error: '提交申请失败' };
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="w-full max-w-md">
        {/* Logo & Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary mb-4 overflow-hidden">
            <Image 
              src="/ai-avatar.jpg" 
              alt="Sam" 
              width={64} 
              height={64}
              className="w-full h-full object-cover"
            />
          </div>
          <h1 className="text-2xl font-semibold text-foreground">Sam @ 泰国项目一部</h1>
          <p className="text-muted-foreground mt-2">广告数据分析系统</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-xl shadow-lg border border-border p-6">
          <h2 className="text-xl font-semibold text-foreground mb-1">登录账户</h2>
          <p className="text-sm text-muted-foreground mb-6">
            输入您的邮箱和密码以登录系统
          </p>
          
          <form onSubmit={handleSubmit} className="space-y-4">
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
                placeholder="your@email.com"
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
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-10 px-3 py-2 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-background"
                required
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full h-10 bg-primary text-primary-foreground rounded-lg font-medium text-sm hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  登录中...
                </>
              ) : (
                '登录'
              )}
            </button>

            <div className="flex items-center justify-center gap-6 text-sm">
              <button
                type="button"
                onClick={() => setShowApplicationDialog(true)}
                className="text-primary hover:underline"
              >
                账号申请
              </button>
              <button
                type="button"
                onClick={() => router.push('/admin')}
                className="text-muted-foreground hover:text-primary hover:underline"
              >
                管理员登录
              </button>
            </div>
          </form>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-muted-foreground mt-6">
          © 2026 Thailand Project Dept 1. Internal Use.
        </p>
      </div>

      <AccountApplicationDialog
        open={showApplicationDialog}
        onOpenChange={setShowApplicationDialog}
        onSubmit={handleSubmitApplication}
      />
    </div>
  );
}

export default function Home() {
  return <AppContent />;
}
