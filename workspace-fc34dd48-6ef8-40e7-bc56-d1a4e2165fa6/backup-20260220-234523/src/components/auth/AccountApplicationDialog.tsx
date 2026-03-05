'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

interface AccountApplicationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (email: string, password: string, applicant: string) => Promise<{ success: boolean; error?: string }>;
}

export function AccountApplicationDialog({ open, onOpenChange, onSubmit }: AccountApplicationDialogProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [applicant, setApplicant] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setLoading(true);

    const result = await onSubmit(email, password, applicant);
    
    if (result.success) {
      setSuccess(true);
      setTimeout(() => {
        onOpenChange(false);
        setEmail('');
        setPassword('');
        setApplicant('');
        setSuccess(false);
      }, 2000);
    } else {
      setError(result.error || '提交失败，请重试');
    }
    
    setLoading(false);
  };

  const handleClose = () => {
    if (!loading) {
      onOpenChange(false);
      setEmail('');
      setPassword('');
      setApplicant('');
      setError('');
      setSuccess(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>账号申请</DialogTitle>
          <DialogDescription>
            填写以下信息提交账号申请，管理员审核后您将收到通知
          </DialogDescription>
        </DialogHeader>

        {success ? (
          <div className="py-8 text-center">
            <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">申请提交成功</h3>
            <p className="text-sm text-muted-foreground">
              您的账号申请已提交，请等待管理员审核
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 py-4">
            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-100 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="app-email" className="text-sm font-medium">
                邮箱地址
              </label>
              <Input
                id="app-email"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="app-password" className="text-sm font-medium">
                密码
              </label>
              <Input
                id="app-password"
                type="password"
                placeholder="设置您的登录密码"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="app-applicant" className="text-sm font-medium">
                申请人姓名
              </label>
              <Input
                id="app-applicant"
                type="text"
                placeholder="您的姓名"
                value={applicant}
                onChange={(e) => setApplicant(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <DialogFooter className="pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={loading}
              >
                取消
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    提交中...
                  </>
                ) : (
                  '提交申请'
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
