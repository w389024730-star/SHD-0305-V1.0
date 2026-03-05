'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { 
  BarChart3, 
  MessageSquare, 
  Database, 
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  User,
  CheckCircle2,
  ArrowLeft,
  AlertTriangle
} from 'lucide-react';

export type NavView = 'dashboard' | 'ai-chat' | 'products' | 'settings';

interface SidebarProps {
  currentView: NavView;
  onViewChange: (view: NavView) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  userEmail?: string;
  onLogout: () => void;
  lastSyncTime?: Date;
  brandName?: string;
  brandLogo?: string;
  onBack?: () => void;
}

const navItems: Array<{ id: NavView; label: string; icon: React.ElementType }> = [
  { id: 'dashboard', label: '数据总览', icon: BarChart3 },
  { id: 'ai-chat', label: 'AI 对话', icon: MessageSquare },
  { id: 'products', label: '产品资料库', icon: Database },
  { id: 'settings', label: '设置', icon: Settings },
];

export function Sidebar({
  currentView,
  onViewChange,
  collapsed,
  onToggleCollapse,
  userEmail,
  onLogout,
  lastSyncTime,
  brandName,
  brandLogo,
  onBack
}: SidebarProps) {
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  const handleLogout = () => {
    setShowLogoutDialog(true);
  };

  const confirmLogout = () => {
    setShowLogoutDialog(false);
    onLogout();
  };

  return (
    <>
      <aside
        className={cn(
          "fixed left-0 top-0 z-50 flex flex-col h-screen bg-white transition-all duration-300 shadow-lg",
          collapsed ? "w-16" : "w-60"
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-border">
          {brandLogo ? (
            <div className="w-8 h-8 rounded-lg overflow-hidden flex-shrink-0">
              <Image 
                src={brandLogo} 
                alt={brandName || 'Brand'}
                width={32}
                height={32}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
              <BarChart3 className="w-4 h-4 text-white" />
            </div>
          )}
          {!collapsed && (
            <div className="overflow-hidden">
              <h1 className="font-semibold text-foreground text-sm truncate">{brandName || 'AD Dashboard'}</h1>
              <p className="text-xs text-muted-foreground truncate">广告数据分析</p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
                  isActive
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                )}
              >
                <Icon className={cn("w-5 h-5 flex-shrink-0", isActive && "text-primary")} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Bottom Section */}
        <div className="border-t border-border p-2 space-y-2">
          {/* Collapse Toggle */}
          <button
            onClick={onToggleCollapse}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-muted/50 transition-colors"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>

          {/* User Info */}
          <div className="flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground justify-center">
            <User className="w-3.5 h-3.5 flex-shrink-0" />
            {!collapsed && userEmail && (
              <span className="truncate">{userEmail}</span>
            )}
          </div>

          {/* Switch Brand Button */}
          {onBack && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className={cn(
                "w-full text-muted-foreground hover:text-foreground",
                collapsed && "justify-center px-2"
              )}
            >
              <ArrowLeft className="w-4 h-4" />
              {!collapsed && <span className="ml-2">切换品牌</span>}
            </Button>
          )}

          {/* Logout Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className={cn(
              "w-full text-muted-foreground hover:text-foreground",
              collapsed && "justify-center px-2"
            )}
          >
            <LogOut className="w-4 h-4" />
            {!collapsed && <span className="ml-2">退出登录</span>}
          </Button>
        </div>
      </aside>

      {/* Logout Confirmation Dialog */}
      <Dialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              确认退出登录
            </DialogTitle>
            <DialogDescription>
              您确定要退出当前账户吗？
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowLogoutDialog(false)}
            >
              取消
            </Button>
            <Button
              variant="destructive"
              onClick={confirmLogout}
            >
              确认退出
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
