'use client';

import React, { useState, useEffect } from 'react';
import { UserPermission } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { 
  User, 
  Shield, 
  Lock,
  Unlock,
  Loader2,
  RefreshCw,
  Search,
  Eye,
  EyeOff,
  Key
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { AlertCircle } from 'lucide-react';

interface UserListProps {
  users: UserPermission[];
  onUpdatePermissions: (email: string, permissions: Partial<UserPermission>) => Promise<{ success: boolean; error?: string }>;
  onDisableUser: (email: string) => Promise<{ success: boolean; error?: string }>;
  onEnableUser: (email: string) => Promise<{ success: boolean; error?: string }>;
  loading: boolean;
  onRefresh: () => void;
}

const brands = [
  { id: '70mai', name: '70mai' },
  { id: 'mibro', name: 'Mibro' },
  { id: 'ddpai', name: 'DDpai' },
];

const channels = [
  { id: 'youtube-kol', name: 'Youtube kol' },
  { id: 'google-cpas', name: 'GOOGLE CPAS' },
  { id: 'fb-cpas', name: 'FB CPAS' },
];

export function UserList({ users, onUpdatePermissions, onDisableUser, onEnableUser, loading, onRefresh }: UserListProps) {
  const [selectedUser, setSelectedUser] = useState<UserPermission | null>(null);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showLockDialog, setShowLockDialog] = useState(false);
  const [lockUserEmail, setLockUserEmail] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [brandChannels, setBrandChannels] = useState<Record<string, { allChannels?: boolean; channels?: string[] }>>({});
  const [updateLoading, setUpdateLoading] = useState(false);
  const [updateError, setUpdateError] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordChanged, setPasswordChanged] = useState(false);

  const filteredUsers = users.filter(user => 
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEditUser = (user: UserPermission) => {
    setSelectedUser(user);
    setShowEditDialog(true);
    setPassword(user.password || '');
    setPasswordChanged(false);
    setShowPassword(false);
    
    const brandIds = Object.keys(user.accessibleBrands);
    setSelectedBrands(brandIds);
    
    const channelsData: Record<string, { allChannels?: boolean; channels?: string[] }> = {};
    brandIds.forEach(brandId => {
      channelsData[brandId] = user.accessibleBrands[brandId];
    });
    setBrandChannels(channelsData);
  };

  const handleUpdatePermissions = async () => {
    if (!selectedUser) return;
    
    setUpdateLoading(true);
    setUpdateError('');

    const updatedPermissions: UserPermission = {
      ...selectedUser,
      accessibleBrands: {},
    };

    selectedBrands.forEach(brandId => {
      updatedPermissions.accessibleBrands[brandId] = brandChannels[brandId];
    });

    const result = await onUpdatePermissions(selectedUser.email, updatedPermissions);
    
    if (result.success) {
      if (passwordChanged && password) {
        try {
          const passwordResponse = await fetch('/api/admin/users/update-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: selectedUser.email, newPassword: password }),
          });
          const passwordResult = await passwordResponse.json();
          if (!passwordResult.success) {
            setUpdateError(passwordResult.error || '密码更新失败');
            setUpdateLoading(false);
            return;
          }
        } catch (error) {
          setUpdateError('密码更新失败');
          setUpdateLoading(false);
          return;
        }
      }
      setShowEditDialog(false);
      onRefresh();
    } else {
      setUpdateError(result.error || '更新失败');
    }
    
    setUpdateLoading(false);
  };

  const toggleBrand = (brandId: string) => {
    if (selectedBrands.includes(brandId)) {
      setSelectedBrands(selectedBrands.filter(b => b !== brandId));
      setBrandChannels(prev => {
        const updated = { ...prev };
        delete updated[brandId];
        return updated;
      });
    } else {
      setSelectedBrands([...selectedBrands, brandId]);
      setBrandChannels(prev => ({
        ...prev,
        [brandId]: { allChannels: false, channels: [] },
      }));
    }
  };

  const toggleAllChannels = (brandId: string) => {
    setBrandChannels(prev => ({
      ...prev,
      [brandId]: { allChannels: true },
    }));
  };

  const toggleChannel = (brandId: string, channelId: string) => {
    const current = brandChannels[brandId];
    if (!current || current.allChannels) return;

    const currentChannels = current.channels || [];
    if (currentChannels.includes(channelId)) {
      setBrandChannels(prev => ({
        ...prev,
        [brandId]: { ...prev[brandId], channels: currentChannels.filter(c => c !== channelId) },
      }));
    } else {
      setBrandChannels(prev => ({
        ...prev,
        [brandId]: { ...prev[brandId], channels: [...currentChannels, channelId] },
      }));
    }
  };

  const handleDisableUser = async (email: string) => {
    setLockUserEmail(email);
    setShowLockDialog(true);
  };

  const confirmDisableUser = async () => {
    setUpdateLoading(true);
    const result = await onDisableUser(lockUserEmail);
    if (result.success) {
      setShowLockDialog(false);
      onRefresh();
    }
    setUpdateLoading(false);
  };

  const handleEnableUser = async (email: string) => {
    setUpdateLoading(true);
    const result = await onEnableUser(email);
    if (result.success) {
      onRefresh();
    }
    setUpdateLoading(false);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">正常</span>;
      case 'disabled':
        return <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded-full">已禁用</span>;
      default:
        return <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full">{status}</span>;
    }
  };

  const getBrandAccessSummary = (user: UserPermission) => {
    const brandIds = Object.keys(user.accessibleBrands);
    if (brandIds.length === 0) return '无权限';
    
    return brandIds.map(brandId => {
      const brand = brands.find(b => b.id === brandId);
      const access = user.accessibleBrands[brandId];
      if (access?.allChannels) return `${brand?.name || brandId}(全部)`;
      return `${brand?.name || brandId}(${access?.channels?.length || 0})`;
    }).join(', ');
  };

  if (filteredUsers.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <User className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
        <h3 className="text-lg font-semibold mb-2">暂无用户</h3>
        <p className="text-sm">还没有创建任何用户</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="搜索用户邮箱..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button variant="outline" onClick={onRefresh} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            刷新
          </Button>
        </div>

        <div className="bg-white border border-border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">邮箱</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">品牌权限</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">状态</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">创建时间</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredUsers.map((user) => (
                <tr key={user.email} className="hover:bg-muted/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <User className="w-4 h-4 text-primary" />
                      </div>
                      <span className="font-medium">{user.email}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {getBrandAccessSummary(user)}
                  </td>
                  <td className="px-4 py-3">
                    {getStatusBadge(user.status)}
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {new Date(user.createdAt).toLocaleString('zh-CN')}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditUser(user)}
                        disabled={updateLoading}
                      >
                        编辑
                      </Button>
                      {user.status === 'active' ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDisableUser(user.email)}
                          disabled={updateLoading}
                        >
                          <Lock className="w-3 h-3" />
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEnableUser(user.email)}
                          disabled={updateLoading}
                        >
                          <Unlock className="w-3 h-3" />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedUser && (
        <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
          <DialogContent className="sm:max-w-[700px]">
            <DialogHeader>
              <DialogTitle>编辑用户权限</DialogTitle>
              <DialogDescription>
                修改用户的品牌和渠道访问权限
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="bg-muted/50 p-3 rounded-lg">
                <div className="text-sm font-medium mb-1">用户信息</div>
                <div className="text-sm">{selectedUser.email}</div>
              </div>

              <div>
                <Label htmlFor="password" className="flex items-center gap-2">
                  <Key className="w-4 h-4" />
                  密码
                </Label>
                <div className="flex gap-2 mt-2">
                  <div className="relative flex-1">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setPasswordChanged(true);
                      }}
                      placeholder="用户密码"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
                {passwordChanged && (
                  <p className="text-xs text-amber-600 mt-1">密码已修改，保存后需要在 Firebase Console 中同步更新</p>
                )}
              </div>

              <div>
                <Label>品牌权限</Label>
                <div className="grid grid-cols-3 gap-3 mt-2">
                  {brands.map(brand => (
                    <div key={brand.id} className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id={`edit-brand-${brand.id}`}
                          checked={selectedBrands.includes(brand.id)}
                          onCheckedChange={() => toggleBrand(brand.id)}
                        />
                        <Label htmlFor={`edit-brand-${brand.id}`} className="font-medium">
                          {brand.name}
                        </Label>
                      </div>

                      {selectedBrands.includes(brand.id) && (
                        <div className="ml-6 space-y-2">
                          <div className="flex items-center gap-2">
                            <Checkbox
                              id={`edit-all-channels-${brand.id}`}
                              checked={brandChannels[brand.id]?.allChannels || false}
                              onCheckedChange={() => toggleAllChannels(brand.id)}
                            />
                            <Label htmlFor={`edit-all-channels-${brand.id}`} className="text-sm">
                              所有渠道
                            </Label>
                          </div>

                          {!brandChannels[brand.id]?.allChannels && (
                            <div className="grid grid-cols-3 gap-2 ml-6">
                              {channels.map(channel => (
                                <div key={channel.id} className="flex items-center gap-1">
                                  <Checkbox
                                    id={`edit-channel-${brand.id}-${channel.id}`}
                                    checked={brandChannels[brand.id]?.channels?.includes(channel.id) || false}
                                    onCheckedChange={() => toggleChannel(brand.id, channel.id)}
                                  />
                                  <Label htmlFor={`edit-channel-${brand.id}-${channel.id}`} className="text-xs">
                                    {channel.name}
                                  </Label>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {updateError && (
                <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-100 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{updateError}</span>
                </div>
              )}
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowEditDialog(false)}
                disabled={updateLoading}
              >
                取消
              </Button>
              <Button
                onClick={handleUpdatePermissions}
                disabled={updateLoading || selectedBrands.length === 0}
              >
                {updateLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : '保存'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      <Dialog open={showLockDialog} onOpenChange={setShowLockDialog}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <Lock className="w-5 h-5" />
              确认锁定用户
            </DialogTitle>
            <DialogDescription>
              锁定后该用户将无法登录系统
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-red-800">确认要锁定以下用户吗？</div>
                  <div className="text-sm text-red-600 mt-1">{lockUserEmail}</div>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowLockDialog(false)}
              disabled={updateLoading}
            >
              取消
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDisableUser}
              disabled={updateLoading}
            >
              {updateLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : '确认锁定'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
