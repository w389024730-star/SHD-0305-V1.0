'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { UserPermission, AccountApplication } from '@/lib/types';
import { ApplicationList } from './ApplicationList';
import { UserList } from './UserList';
import { Button } from '@/components/ui/button';
import { 
  Shield, 
  Users, 
  FileText, 
  LogOut,
  Loader2,
  LayoutDashboard
} from 'lucide-react';

export function AdminDashboard() {
  const { user, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<'applications' | 'users'>('applications');
  const [applications, setApplications] = useState<AccountApplication[]>([]);
  const [users, setUsers] = useState<UserPermission[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchApplications = async () => {
    try {
      const response = await fetch('/api/admin/applications');
      const data = await response.json();
      if (data.success) {
        setApplications(data.applications);
      }
    } catch (error) {
      console.error('Failed to fetch applications:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/admin/users');
      const data = await response.json();
      if (data.success) {
        setUsers(data.users);
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    await Promise.all([fetchApplications(), fetchUsers()]);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApproveApplication = async (applicationId: string, approvedBrands: any, comment: string) => {
    setActionLoading(true);
    try {
      const response = await fetch('/api/admin/approve-application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId,
          approvedBrands,
          reviewerEmail: user?.email,
          comment,
        }),
      });
      const data = await response.json();
      
      if (data.success) {
        await fetchData();
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error: any) {
      return { success: false, error: error.message || '批准失败' };
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectApplication = async (applicationId: string, comment: string) => {
    setActionLoading(true);
    try {
      const response = await fetch('/api/admin/reject-application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId,
          reviewerEmail: user?.email,
          comment,
        }),
      });
      const data = await response.json();
      
      if (data.success) {
        await fetchData();
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error: any) {
      return { success: false, error: error.message || '拒绝失败' };
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdatePermissions = async (email: string, permissions: Partial<UserPermission>) => {
    setActionLoading(true);
    try {
      const response = await fetch('/api/admin/users/update-permissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, permissions }),
      });
      const data = await response.json();
      
      if (data.success) {
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error: any) {
      return { success: false, error: error.message || '更新失败' };
    } finally {
      setActionLoading(false);
    }
  };

  const handleDisableUser = async (email: string) => {
    setActionLoading(true);
    try {
      const response = await fetch('/api/admin/users/disable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      
      if (data.success) {
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error: any) {
      return { success: false, error: error.message || '禁用失败' };
    } finally {
      setActionLoading(false);
    }
  };

  const handleEnableUser = async (email: string) => {
    setActionLoading(true);
    try {
      const response = await fetch('/api/admin/users/enable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      
      if (data.success) {
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error: any) {
      return { success: false, error: error.message || '启用失败' };
    } finally {
      setActionLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 to-slate-100">
      <header className="bg-white border-b border-border shadow-sm shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-foreground">管理员后台</h1>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
            </div>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              退出登录
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setActiveTab('applications')}
              className={`flex items-center gap-3 p-6 rounded-xl border-2 transition-all ${
                activeTab === 'applications'
                  ? 'border-primary bg-primary/5'
                  : 'border-border bg-white hover:border-primary/50'
              }`}
            >
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                activeTab === 'applications' ? 'bg-primary' : 'bg-muted'
              }`}>
                <FileText className={`w-6 h-6 ${
                  activeTab === 'applications' ? 'text-primary-foreground' : 'text-muted-foreground'
                }`} />
              </div>
              <div className="text-left">
                <div className="text-2xl font-bold text-foreground">
                  {applications.filter(a => a.status === 'pending').length}
                </div>
                <div className="text-sm text-muted-foreground">待审核申请</div>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('users')}
              className={`flex items-center gap-3 p-6 rounded-xl border-2 transition-all ${
                activeTab === 'users'
                  ? 'border-primary bg-primary/5'
                  : 'border-border bg-white hover:border-primary/50'
              }`}
            >
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                activeTab === 'users' ? 'bg-primary' : 'bg-muted'
              }`}>
                <Users className={`w-6 h-6 ${
                  activeTab === 'users' ? 'text-primary-foreground' : 'text-muted-foreground'
                }`} />
              </div>
              <div className="text-left">
                <div className="text-2xl font-bold text-foreground">
                  {users.filter(u => u.status === 'active').length}
                </div>
                <div className="text-sm text-muted-foreground">活跃用户</div>
              </div>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-border shadow-sm">
          <div className="border-b border-border px-6 py-4">
            <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
              {activeTab === 'applications' ? (
                <>
                  <FileText className="w-5 h-5" />
                  账号申请管理
                </>
              ) : (
                <>
                  <Users className="w-5 h-5" />
                  用户列表
                </>
              )}
            </h2>
          </div>

          <div className="p-6">
            {activeTab === 'applications' ? (
              <ApplicationList
                applications={applications}
                onApprove={handleApproveApplication}
                onReject={handleRejectApplication}
                loading={actionLoading}
              />
            ) : (
              <UserList
                users={users}
                onUpdatePermissions={handleUpdatePermissions}
                onDisableUser={handleDisableUser}
                onEnableUser={handleEnableUser}
                loading={actionLoading}
                onRefresh={fetchData}
              />
            )}
          </div>
        </div>
      </main>

      <footer className="py-6 border-t border-border shrink-0">
        <p className="text-center text-sm text-muted-foreground">
          © 2026 Thailand Project Dept 1. Internal Use.
        </p>
      </footer>
    </div>
  );
}
