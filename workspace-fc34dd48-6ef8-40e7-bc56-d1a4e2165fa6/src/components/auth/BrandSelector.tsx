'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import Image from 'next/image';
import { 
  BarChart3, 
  LogOut, 
  Store, 
  Radio,
  ChevronRight,
  Check,
  Construction,
  Loader2
} from 'lucide-react';
import { brands, isChannelAvailable } from '@/lib/mockData';
import { useUserPermissions } from '@/contexts/UserPermissionContext';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface BrandSelectorProps {
  onSelect: (brandId: string, channelId: string) => void;
  onLogout: () => void;
  userEmail?: string;
}

export function BrandSelector({ onSelect, onLogout, userEmail }: BrandSelectorProps) {
  const [selectedBrand, setSelectedBrand] = useState<string>('');
  const [selectedChannel, setSelectedChannel] = useState<string>('');
  const { hasAccessToBrand, hasAccessToChannel, loading: permissionLoading, permissions, isAdmin } = useUserPermissions();

  const handleBrandSelect = (brandId: string) => {
    setSelectedBrand(brandId);
    setSelectedChannel(''); // Reset channel when brand changes
  };

  const handleContinue = () => {
    if (selectedBrand && selectedChannel) {
      onSelect(selectedBrand, selectedChannel);
    }
  };

  const selectedBrandData = brands.find(b => b.id === selectedBrand);

  const getChannelIcon = (type: string) => {
    switch (type) {
      case 'shopee':
        return <Store className="w-4 h-4" />;
      case 'lazada':
        return <Store className="w-4 h-4" />;
      case 'tiktok':
        return <Radio className="w-4 h-4" />;
      case 'facebook':
        return <Radio className="w-4 h-4" />;
      case 'google':
        return <Radio className="w-4 h-4" />;
      default:
        return <Store className="w-4 h-4" />;
    }
  };

  // 根据权限过滤品牌
  const availableBrands = permissionLoading 
    ? [] 
    : brands.filter(brand => {
      const hasAccess = hasAccessToBrand(brand.id);
      console.log(`Brand ${brand.id} access:`, hasAccess);
      return hasAccess;
    });
  
  console.log('Permission loading:', permissionLoading);
  console.log('Available brands:', availableBrands);
  console.log('Permissions:', permissions);
  console.log('Is admin:', isAdmin);

  // 分离可用和不可用的渠道
  const availableChannels = selectedBrandData?.channels.filter(c => 
    isChannelAvailable(selectedBrandData.id, c.id) && hasAccessToChannel(selectedBrandData.id, c.id)
  ) || [];
  
  const unavailableChannels = selectedBrandData?.channels.filter(c => 
    !isChannelAvailable(selectedBrandData.id, c.id) || !hasAccessToChannel(selectedBrandData.id, c.id)
  ) || [];

  return (
    <TooltipProvider>
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 to-slate-100">
        {/* Header */}
        <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-border">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <BarChart3 className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-foreground">AD Dashboard</span>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={onLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                退出
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl space-y-6">
            {/* Step Indicator */}
            <div className="flex items-center justify-center gap-2 text-sm">
              <div className="flex items-center gap-2 text-primary">
                <div className="w-6 h-6 rounded-full bg-primary text-white text-xs flex items-center justify-center">
                  ✓
                </div>
                <span>登录成功</span>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
              <div className="flex items-center gap-2 text-foreground font-medium">
                <div className="w-6 h-6 rounded-full bg-primary text-white text-xs flex items-center justify-center">
                  2
                </div>
                <span>选择品牌和渠道</span>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
              <div className="flex items-center gap-2 text-muted-foreground">
                <div className="w-6 h-6 rounded-full bg-muted text-muted-foreground text-xs flex items-center justify-center">
                  3
                </div>
                <span>查看数据</span>
              </div>
            </div>

            {/* Brand Selection */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>选择品牌</CardTitle>
                <CardDescription>
                  请选择您要查看数据的品牌
                </CardDescription>
              </CardHeader>
              <CardContent>
                {permissionLoading ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
                    <p className="text-muted-foreground">正在加载权限...</p>
                  </div>
                ) : availableBrands.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Store className="w-12 h-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground mb-2">暂无可用品牌</p>
                    <p className="text-sm text-muted-foreground">
                      您还没有被分配任何品牌权限，请联系管理员
                    </p>
                  </div>
                ) : (
                  <RadioGroup 
                    value={selectedBrand} 
                    onValueChange={handleBrandSelect}
                    className="grid grid-cols-1 md:grid-cols-3 gap-4"
                  >
                    {availableBrands.map((brand) => (
                      <Label
                        key={brand.id}
                        htmlFor={brand.id}
                        className={`
                          relative flex flex-col items-center justify-center p-6 rounded-xl border-2 cursor-pointer
                          transition-all duration-200
                          ${selectedBrand === brand.id 
                            ? 'border-primary bg-primary/5' 
                            : 'border-border hover:border-primary/50 hover:bg-slate-50'}
                        `}
                      >
                        <RadioGroupItem 
                          value={brand.id} 
                          id={brand.id} 
                        className="sr-only"
                      />
                      <div className={`
                        w-16 h-16 rounded-xl flex items-center justify-center mb-3 overflow-hidden
                        ${selectedBrand === brand.id ? 'ring-2 ring-primary' : 'bg-muted'}
                      `}>
                        {brand.logo ? (
                          <Image 
                            src={brand.logo} 
                            alt={brand.name}
                            width={64}
                            height={64}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Store className="w-6 h-6 text-muted-foreground" />
                        )}
                      </div>
                      <span className="font-medium">{brand.name}</span>
                      <span className="text-xs text-muted-foreground mt-1">
                        {brand.channels.length} 个渠道
                      </span>
                      {selectedBrand === brand.id && (
                        <div className="absolute top-2 right-2">
                          <Check className="w-5 h-5 text-primary" />
                        </div>
                      )}
                    </Label>
                  ))}
                </RadioGroup>
                )}
              </CardContent>
            </Card>

            {/* Channel Selection */}
            {selectedBrandData && (
              <Card className="border-0 shadow-lg animate-in slide-in-from-bottom-4 duration-300">
                <CardHeader>
                  <CardTitle>选择投放渠道</CardTitle>
                  <CardDescription>
                    {selectedBrandData.name} 的可用投放渠道
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* 可选渠道 */}
                  {availableChannels.length > 0 && (
                    <RadioGroup 
                      value={selectedChannel} 
                      onValueChange={setSelectedChannel}
                      className="grid grid-cols-1 md:grid-cols-3 gap-3"
                    >
                      {availableChannels.map((channel) => (
                        <Label
                          key={channel.id}
                          htmlFor={channel.id}
                          className={`
                            relative flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer
                            transition-all duration-200
                            ${selectedChannel === channel.id 
                              ? 'border-primary bg-primary/5' 
                              : 'border-border hover:border-primary/50 hover:bg-slate-50'}
                          `}
                        >
                          <RadioGroupItem 
                            value={channel.id} 
                            id={channel.id} 
                            className="sr-only"
                          />
                          <div className={`
                            w-10 h-10 rounded-lg flex items-center justify-center
                            ${selectedChannel === channel.id ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}
                          `}>
                            {getChannelIcon(channel.type)}
                          </div>
                          <div className="flex-1">
                            <span className="font-medium text-sm">{channel.name}</span>
                          </div>
                          {selectedChannel === channel.id && (
                            <div className="absolute top-2 right-2">
                              <Check className="w-5 h-5 text-primary" />
                            </div>
                          )}
                        </Label>
                      ))}
                    </RadioGroup>
                  )}
                  
                  {/* 不可选渠道 */}
                  {unavailableChannels.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground">开发中的渠道：</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {unavailableChannels.map((channel) => (
                          <Tooltip key={channel.id}>
                            <TooltipTrigger asChild>
                              <div className="flex items-center gap-4 p-4 rounded-xl border-2 border-dashed border-border bg-muted/30 cursor-not-allowed opacity-60">
                                <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-muted text-muted-foreground">
                                  {getChannelIcon(channel.type)}
                                </div>
                                <div className="flex-1">
                                  <span className="font-medium text-sm text-muted-foreground">{channel.name}</span>
                                </div>
                                <Construction className="w-4 h-4 text-yellow-500" />
                              </div>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>🚧 开发中，敬请期待</p>
                            </TooltipContent>
                          </Tooltip>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Continue Button */}
            <Button
              size="lg"
              className="w-full"
              disabled={!selectedBrand || !selectedChannel}
              onClick={handleContinue}
            >
              进入数据分析
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </main>
      </div>
    </TooltipProvider>
  );
}
