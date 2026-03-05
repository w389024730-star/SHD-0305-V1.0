'use client';

import React, { useState, useEffect } from 'react';
import { AccountApplication } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { 
  Calendar, 
  User, 
  CheckCircle2, 
  XCircle, 
  Loader2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff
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
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';

interface ApplicationListProps {
  applications: AccountApplication[];
  onApprove: (applicationId: string, approvedBrands: any, comment: string) => Promise<{ success: boolean; error?: string; message?: string; email?: string }>;
  onReject: (applicationId: string, comment: string) => Promise<{ success: boolean; error?: string }>;
  loading: boolean;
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

export function ApplicationList({ applications, onApprove, onReject, loading }: ApplicationListProps) {
  const [selectedApplication, setSelectedApplication] = useState<AccountApplication | null>(null);
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [successEmail, setSuccessEmail] = useState('');
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [brandChannels, setBrandChannels] = useState<Record<string, { allChannels: boolean; channels?: string[] }>>({});
  const [comment, setComment] = useState('');
  const [expandDetails, setExpandDetails] = useState<Record<string, boolean>>({});

  const handleApprove = async () => {
    if (!selectedApplication) return;
    
    const approvedBrands: Record<string, { allChannels?: boolean; channels?: string[] }> = {};
    selectedBrands.forEach(brandId => {
      approvedBrands[brandId] = brandChannels[brandId];
    });

    const result = await onApprove(selectedApplication.id, approvedBrands, comment);
    if (result.success) {
      setShowApproveDialog(false);
      setComment('');
      setSelectedBrands([]);
      setBrandChannels({});
      setSuccessEmail(result.email || selectedApplication.email);
      setShowSuccessDialog(true);
    }
  };

  const handleReject = async () => {
    if (!selectedApplication) return;
    
    const result = await onReject(selectedApplication.id, comment);
    if (result.success) {
      setShowRejectDialog(false);
      setComment('');
    }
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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs font-medium rounded-full">待审核</span>;
      case 'approved':
        return <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">已批准</span>;
      case 'rejected':
        return <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded-full">已拒绝</span>;
      default:
        return <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full">{status}</span>;
    }
  };

  const filteredApplications = applications.filter(app => app.status === 'pending');

  if (filteredApplications.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <CheckCircle2 className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
        <h3 className="text-lg font-semibold mb-2">暂无待审核申请</h3>
        <p className="text-sm">所有账号申请都已处理完成</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {filteredApplications.map((application) => (
          <div key={application.id} className="bg-white border border-border rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="font-medium text-foreground">{application.applicant}</div>
                  <div className="text-sm text-muted-foreground">{application.email}</div>
                </div>
              </div>
              {getStatusBadge(application.status)}
            </div>

            <div className="mt-3 pt-3 border-t border-border">
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  申请时间：{new Date(application.createdAt).toLocaleString('zh-CN')}
                </span>
                <button
                  onClick={() => setExpandDetails(prev => ({ ...prev, [application.id]: !prev[application.id] }))}
                  className="text-primary hover:underline"
                >
                  {expandDetails[application.id] ? (
                    <span className="flex items-center gap-1">
                      <EyeOff className="w-3 h-3" />
                      收起详情
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      查看详情
                    </span>
                  )}
                </button>
              </div>

              {expandDetails[application.id] && (
                <div className="space-y-3 pt-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>申请人</Label>
                      <div className="font-medium">{application.applicant}</div>
                    </div>
                    <div>
                      <Label>邮箱</Label>
                      <div className="font-medium">{application.email}</div>
                    </div>
                  </div>

                  {application.reviewedAt && (
                    <div className="bg-muted/50 p-3 rounded-lg">
                      <div className="text-sm font-medium mb-1">审核记录</div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">审核人：</span>
                          <span className="font-medium">{application.reviewedBy}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">审核时间：</span>
                          <span className="font-medium">{new Date(application.reviewedAt).toLocaleString('zh-CN')}</span>
                        </div>
                      </div>
                      {application.comment && (
                        <div className="mt-2">
                          <span className="text-muted-foreground">审核意见：</span>
                          <span className="font-medium">{application.comment}</span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => {
                        setSelectedApplication(application);
                        setShowApproveDialog(true);
                        setSelectedBrands([]);
                        setBrandChannels({});
                        setComment('');
                      }}
                      disabled={loading || application.status !== 'pending'}
                    >
                      <CheckCircle2 className="w-4 h-4 mr-1" />
                      批准
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => {
                        setSelectedApplication(application);
                        setShowRejectDialog(true);
                        setComment('');
                      }}
                      disabled={loading || application.status !== 'pending'}
                    >
                      <XCircle className="w-4 h-4 mr-1" />
                      拒绝
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {selectedApplication && (
        <>
          <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
            <DialogContent className="sm:max-w-[700px]">
              <DialogHeader>
                <DialogTitle>批准账号申请</DialogTitle>
                <DialogDescription>
                  为申请用户分配品牌和渠道权限
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div>
                  <Label>选择可访问的品牌</Label>
                  <div className="grid grid-cols-3 gap-3 mt-2">
                    {brands.map(brand => (
                      <div key={brand.id} className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id={`brand-${brand.id}`}
                            checked={selectedBrands.includes(brand.id)}
                            onCheckedChange={() => toggleBrand(brand.id)}
                          />
                          <Label htmlFor={`brand-${brand.id}`} className="font-medium">
                            {brand.name}
                          </Label>
                        </div>

                        {selectedBrands.includes(brand.id) && (
                          <div className="ml-6 space-y-2">
                            <div className="flex items-center gap-2">
                              <Checkbox
                                id={`all-channels-${brand.id}`}
                                checked={brandChannels[brand.id]?.allChannels || false}
                                onCheckedChange={() => toggleAllChannels(brand.id)}
                              />
                              <Label htmlFor={`all-channels-${brand.id}`} className="text-sm">
                                所有渠道
                              </Label>
                            </div>

                            {!brandChannels[brand.id]?.allChannels && (
                              <div className="grid grid-cols-3 gap-2 ml-6">
                                {channels.map(channel => (
                                  <div key={channel.id} className="flex items-center gap-1">
                                    <Checkbox
                                      id={`channel-${brand.id}-${channel.id}`}
                                      checked={brandChannels[brand.id]?.channels?.includes(channel.id) || false}
                                      onCheckedChange={() => toggleChannel(brand.id, channel.id)}
                                    />
                                    <Label htmlFor={`channel-${brand.id}-${channel.id}`} className="text-xs">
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

                <div>
                  <Label htmlFor="approve-comment">审核意见（可选）</Label>
                  <Textarea
                    id="approve-comment"
                    placeholder="请填写审核意见..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={3}
                  />
                </div>

                <div className="bg-muted/50 p-3 rounded-lg text-sm">
                  <div className="font-medium mb-1">申请信息</div>
                  <div className="grid grid-cols-2 gap-2">
                    <div><span className="text-muted-foreground">申请人：</span>{selectedApplication.applicant}</div>
                    <div><span className="text-muted-foreground">邮箱：</span>{selectedApplication.email}</div>
                    <div><span className="text-muted-foreground">申请时间：</span>{new Date(selectedApplication.createdAt).toLocaleString('zh-CN')}</div>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setShowApproveDialog(false)}
                  disabled={loading}
                >
                  取消
                </Button>
                <Button
                  onClick={handleApprove}
                  disabled={loading || selectedBrands.length === 0}
                >
                  {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : '确认批准'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>拒绝账号申请</DialogTitle>
                <DialogDescription>
                  拒绝后将无法恢复，请确认操作
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div>
                  <Label htmlFor="reject-comment">拒绝原因 *</Label>
                  <Textarea
                    id="reject-comment"
                    placeholder="请填写拒绝原因..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={4}
                    required
                  />
                </div>

                <div className="bg-muted/50 p-3 rounded-lg text-sm">
                  <div className="font-medium mb-1">申请信息</div>
                  <div className="grid grid-cols-2 gap-2">
                    <div><span className="text-muted-foreground">申请人：</span>{selectedApplication.applicant}</div>
                    <div><span className="text-muted-foreground">邮箱：</span>{selectedApplication.email}</div>
                    <div><span className="text-muted-foreground">申请时间：</span>{new Date(selectedApplication.createdAt).toLocaleString('zh-CN')}</div>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setShowRejectDialog(false)}
                  disabled={loading}
                >
                  取消
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleReject}
                  disabled={loading || !comment.trim()}
                >
                  {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : '确认拒绝'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-green-600">
                  <CheckCircle2 className="w-5 h-5" />
                  批准成功
                </DialogTitle>
                <DialogDescription>
                  用户权限已分配，请完成以下步骤
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                  <div className="font-medium text-green-800 mb-2">下一步：创建用户账号</div>
                  <p className="text-sm text-green-700 mb-3">
                    请在 Firebase Console 中手动创建用户账号：
                  </p>
                  <div className="bg-white p-3 rounded border text-sm space-y-1">
                    <div><span className="text-muted-foreground">邮箱：</span><span className="font-medium">{successEmail}</span></div>
                    <div><span className="text-muted-foreground">密码：</span><span className="font-medium">用户申请时填写的密码</span></div>
                  </div>
                </div>

                <div className="text-sm text-muted-foreground">
                  <p className="mb-2">操作步骤：</p>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>打开 <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Firebase Console</a></li>
                    <li>选择项目 <span className="font-medium">shd-shopee-mirbo</span></li>
                    <li>进入 Authentication → Users</li>
                    <li>点击 "Add user" 添加用户</li>
                    <li>输入邮箱和密码</li>
                  </ol>
                </div>
              </div>

              <DialogFooter>
                <Button onClick={() => setShowSuccessDialog(false)}>
                  我知道了
                </Button>
                <Button
                  variant="outline"
                  onClick={() => window.open('https://console.firebase.google.com/project/shd-shopee-mirbo/authentication/users', '_blank')}
                >
                  打开 Firebase Console
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      )}
    </>
  );
}
