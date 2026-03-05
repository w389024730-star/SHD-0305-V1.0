'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { DateRangeSelector } from './DateRangeSelector';
import { MetricCards } from './MetricCard';
import { TrendChart } from './TrendChart';
import { CampaignTable } from './CampaignTable';
import { RoasRankingCard } from './RoasRanking';
import { SkuPerformance } from './SkuPerformance';
import { Sidebar, NavView } from './Sidebar';
import { AIChat } from './AIChat';
import { brands, generateRoasRanking } from '@/lib/mockData';
import { DailyData, Campaign, DashboardMetrics, SKU, RoasRanking } from '@/lib/types';
import { getFirebaseForBrand } from '@/lib/firebase';
import { User, Auth } from 'firebase/auth';
import { useAuth } from '@/contexts/AuthContext';
import { 
  BarChart3, 
  LogOut, 
  RefreshCw, 
  ChevronLeft,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Database
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { zhCN } from 'date-fns/locale';

interface DashboardProps {
  brandId: string;
  channelId: string;
  onBack: () => void;
  onLogout: () => void;
  userEmail?: string;
}

interface ParsedItem {
  campaign: string;
  date: string;
  purchases: number;
  sales: number;
  sku: string;
  spend: number;
  visitors: number;
}

export function Dashboard({ brandId, channelId, onBack, onLogout, userEmail }: DashboardProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<{
    totalRecords?: number;
    totalDays?: number;
    totalCampaigns?: number;
    totalSkus?: number;
    dateRange?: { start: string; end: string };
  } | null>(null);
  
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [minDate, setMinDate] = useState<Date | null>(null);
  const [maxDate, setMaxDate] = useState<Date | null>(null);
  
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [dailyData, setDailyData] = useState<DailyData[]>([]);
  const [skuData, setSkuData] = useState<SKU[]>([]);
  const [lastSyncTime, setLastSyncTime] = useState<Date>(new Date());
  
  const [rawData, setRawData] = useState<ParsedItem[]>([]);
  
  // Sidebar state
  const [currentView, setCurrentView] = useState<NavView>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  
  const brand = brands.find(b => b.id === brandId);
  const channel = brand?.channels.find(c => c.id === channelId);
  
  const { user: currentUser, loading: authLoading } = useAuth();
  
  const getBrandAuth = (): Auth | null => {
    const { auth } = getFirebaseForBrand(brandId, channelId);
    return auth;
  };

  // 监听认证状态
  useEffect(() => {
    if (authLoading) return;
    
    if (!currentUser) {
      setError('用户未登录，请重新登录');
      setIsLoading(false);
    }
  }, [currentUser, authLoading]);

  // 获取Firebase数据
  useEffect(() => {
    if (!currentUser || authLoading) return;
    
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        const brandAuth = getBrandAuth();
        
        if (!brandAuth) {
          console.log('[Dashboard] No auth for brand:', brandId);
          setError('Firebase 配置缺失');
          setIsLoading(false);
          return;
        }
        
        const brandCurrentUser = brandAuth.currentUser;
        
        if (!brandCurrentUser) {
          console.log('[Dashboard] No user for brand:', brandId);
          setError('请重新登录以访问该品牌数据');
          setIsLoading(false);
          return;
        }
        
        const token = await brandCurrentUser.getIdToken(true);
        console.log('[Dashboard] Fetching with token for:', brandCurrentUser.email, 'brand:', brandId, 'channel:', channelId);
        console.log('[Dashboard] Token preview:', token.substring(0, 30) + '...');
        console.log('[Dashboard] Auth config:', {
          hasAuth: !!brandAuth,
          hasCurrentUser: !!brandCurrentUser,
          userEmail: brandCurrentUser.email,
          uid: brandCurrentUser.uid,
          brandId,
          channelId
        });
        
        const response = await fetch(`/api/dashboard?brand=${brandId}&channel=${channelId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        
        const result = await response.json();
        console.log('API Response:', result);
        
        if (result.success && result.data) {
          // 保存原始解析数据
          if (result.rawData) {
            setRawData(result.rawData);
          }
          
          // 设置每日数据
          if (result.data.dailyData && result.data.dailyData.length > 0) {
            const dd = result.data.dailyData;
            setDailyData(dd);
            
            if (dd.length > 0) {
              const min = parseISO(dd[0].date);
              const max = parseISO(dd[dd.length - 1].date);
              setMinDate(min);
              setMaxDate(max);
              setStartDate(min);
              setEndDate(max);
            }
          }
          
          // 设置Campaign数据
          if (result.data.campaigns) {
            setCampaigns(result.data.campaigns);
          }
          
          // 设置SKU数据
          if (result.data.skus) {
            setSkuData(result.data.skus);
          }
          
          // 设置指标
          if (result.data.metrics) {
            setMetrics(result.data.metrics);
          }
          
          // 设置统计信息
          if (result.stats) {
            setStats(result.stats);
          }
        } else if (result.needsAuth) {
          setError(result.error || '认证失败');
        } else {
          setError(result.error || '获取数据失败');
        }
        
        setLastSyncTime(new Date());
      } catch (err) {
        console.error('Fetch error:', err);
        setError('加载数据时发生错误');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, [currentUser, authLoading, brandId, channelId]);

  // FB CPAS 只统计 AlwaysOn Campaign 的数据
  const alwaysonRawData = useMemo(() => {
    if (channelId !== 'fb-cpas') return rawData;
    return rawData.filter(item => 
      item.campaign && item.campaign.toLowerCase().includes('alwayson')
    );
  }, [rawData, channelId]);

  // 根据日期范围过滤数据 - 如果日期未设置则返回所有数据
  // FB CPAS 只统计 AlwaysOn Campaign 的数据
  const filteredDailyData = useMemo(() => {
    if (channelId === 'fb-cpas') {
      const dataSource = alwaysonRawData;
      
      if (dataSource.length === 0) return [];
      
      const filtered = dataSource.filter(item => {
        if (!startDate || !endDate) return true;
        const date = parseISO(item.date);
        return date >= startDate && date <= endDate;
      });
      
      const dailyMap = new Map<string, { sales: number; spend: number; purchases: number; visitors: number }>();
      
      filtered.forEach(item => {
        const existing = dailyMap.get(item.date) || { sales: 0, spend: 0, purchases: 0, visitors: 0 };
        existing.sales += item.sales;
        existing.spend += item.spend;
        existing.purchases += item.purchases;
        existing.visitors += item.visitors;
        dailyMap.set(item.date, existing);
      });
      
      return Array.from(dailyMap.entries())
        .map(([date, data]) => ({
          date,
          sales: Math.round(data.sales),
          spend: Math.round(data.spend),
          purchases: Math.round(data.purchases),
          visitors: Math.round(data.visitors),
          roas: data.spend > 0 ? parseFloat((data.sales / data.spend).toFixed(2)) : 0,
        }))
        .sort((a, b) => a.date.localeCompare(b.date));
    }
    
    let data = dailyData;
    
    if (startDate && endDate) {
      data = data.filter(dd => {
        const date = parseISO(dd.date);
        return date >= startDate && date <= endDate;
      });
    }
    
    return data;
  }, [dailyData, startDate, endDate, channelId, alwaysonRawData]);

  const filteredCampaigns = useMemo(() => {
    const dataSource = channelId === 'fb-cpas' ? alwaysonRawData : rawData;
    
    if (!startDate || !endDate || dataSource.length === 0) {
      return campaigns;
    }
    
    // 根据日期范围过滤原始数据
    const filtered = dataSource.filter(item => {
      const date = parseISO(item.date);
      return date >= startDate && date <= endDate;
    });
    
    // 按Campaign聚合
    const campaignMap = new Map<string, { 
      sales: number; 
      spend: number; 
      purchases: number; 
      visitors: number;
      dailyData: Array<{ date: string; sales: number; spend: number; purchases: number; visitors: number; roas: number }>;
    }>();
    
    filtered.forEach(item => {
      if (!item.campaign) return;
      
      const existing = campaignMap.get(item.campaign) || { 
        sales: 0, 
        spend: 0, 
        purchases: 0, 
        visitors: 0,
        dailyData: []
      };
      
      existing.sales += item.sales;
      existing.spend += item.spend;
      existing.purchases += item.purchases;
      existing.visitors += item.visitors;
      
      // 添加每日数据
      const existingDay = existing.dailyData.find(d => d.date === item.date);
      if (existingDay) {
        existingDay.sales += item.sales;
        existingDay.spend += item.spend;
        existingDay.purchases += item.purchases;
        existingDay.visitors += item.visitors;
      } else {
        existing.dailyData.push({
          date: item.date,
          sales: item.sales,
          spend: item.spend,
          purchases: item.purchases,
          visitors: item.visitors,
          roas: item.spend > 0 ? parseFloat((item.sales / item.spend).toFixed(2)) : 0
        });
      }
      
      campaignMap.set(item.campaign, existing);
    });
    
    // 排序每日数据
    campaignMap.forEach(data => {
      data.dailyData.sort((a, b) => a.date.localeCompare(b.date));
    });
    
    // 转换为Campaign数组
    const result: Campaign[] = Array.from(campaignMap.entries())
      .map(([name, data]) => {
        const sales = Math.round(data.sales);
        const spend = Math.round(data.spend);
        
        return {
          id: name,
          name,
          visitors: Math.round(data.visitors),
          spend,
          purchases: Math.round(data.purchases),
          sales,
          roas: spend > 0 ? parseFloat((sales / spend).toFixed(2)) : 0,
          dateRange: {
            start: format(startDate, 'yyyy-MM-dd'),
            end: format(endDate, 'yyyy-MM-dd')
          },
          dailyData: data.dailyData.map(d => {
            const daySales = Math.round(d.sales);
            const daySpend = Math.round(d.spend);
            return {
              ...d,
              sales: daySales,
              spend: daySpend,
              purchases: Math.round(d.purchases),
              visitors: Math.round(d.visitors),
              roas: daySpend > 0 ? parseFloat((daySales / daySpend).toFixed(2)) : 0
            };
          })
        };
      })
      .sort((a, b) => b.sales - a.sales);
    
    return result;
  }, [campaigns, alwaysonRawData, rawData, startDate, endDate, channelId]);

  // 根据日期范围重新计算指标 (FB CPAS 只统计 AlwaysOn)
  const filteredMetrics = useMemo(() => {
    const dataSource = channelId === 'fb-cpas' ? alwaysonRawData : rawData;
    
    if (startDate && endDate && dataSource.length > 0) {
      const filtered = dataSource.filter(item => {
        const date = parseISO(item.date);
        return date >= startDate && date <= endDate;
      });
      
      const totalSales = Math.round(filtered.reduce((sum, d) => sum + d.sales, 0));
      const totalSpend = Math.round(filtered.reduce((sum, d) => sum + d.spend, 0));
      const totalOrders = Math.round(filtered.reduce((sum, d) => sum + d.purchases, 0));
      const totalVisitors = Math.round(filtered.reduce((sum, d) => sum + d.visitors, 0));
      
      return {
        totalSales,
        totalSpend,
        overallRoas: totalSpend > 0 ? parseFloat((totalSales / totalSpend).toFixed(2)) : 0,
        totalOrders,
        totalVisitors,
        avgCpa: totalOrders > 0 ? Math.round(totalSpend / totalOrders) : 0,
        dateRange: metrics?.dateRange || { start: '', end: '' },
      };
    }
    
    if (filteredDailyData.length > 0) {
      const totalSales = Math.round(filteredDailyData.reduce((sum, d) => sum + d.sales, 0));
      const totalSpend = Math.round(filteredDailyData.reduce((sum, d) => sum + d.spend, 0));
      const totalOrders = Math.round(filteredDailyData.reduce((sum, d) => sum + d.purchases, 0));
      const totalVisitors = Math.round(filteredDailyData.reduce((sum, d) => sum + d.visitors, 0));
      
      return {
        totalSales,
        totalSpend,
        overallRoas: totalSpend > 0 ? parseFloat((totalSales / totalSpend).toFixed(2)) : 0,
        totalOrders,
        totalVisitors,
        avgCpa: totalOrders > 0 ? Math.round(totalSpend / totalOrders) : 0,
        dateRange: metrics?.dateRange || { start: '', end: '' },
      };
    }
    return metrics;
  }, [metrics, filteredDailyData, alwaysonRawData, rawData, startDate, endDate, channelId]);

  // 根据日期范围过滤SKU数据 (FB CPAS 只统计 AlwaysOn)
  const filteredSkuData = useMemo(() => {
    const dataSource = channelId === 'fb-cpas' ? alwaysonRawData : rawData;
    
    if (dataSource.length === 0) return skuData;
    
    const filtered = dataSource.filter(item => {
      // 如果日期未设置则返回所有数据
      if (!startDate || !endDate) return true;
      const date = parseISO(item.date);
      return date >= startDate && date <= endDate;
    });
    
    // 按SKU聚合
    const skuMap = new Map<string, { sales: number; orders: number; spend: number; visitors: number; campaigns: Set<string> }>();
    
    filtered.forEach(item => {
      if (!item.sku) return;
      
      const existing = skuMap.get(item.sku) || { 
        sales: 0, 
        orders: 0, 
        spend: 0, 
        visitors: 0, 
        campaigns: new Set() 
      };
      
      existing.sales += item.sales;
      existing.orders += item.purchases;
      existing.spend += item.spend;
      existing.visitors += item.visitors;
      existing.campaigns.add(item.campaign);
      
      skuMap.set(item.sku, existing);
    });
    
    // 转换为数组并排序
    const result: SKU[] = Array.from(skuMap.entries())
      .map(([name, data]) => ({
        id: name,
        name,
        campaignId: '',
        campaignName: Array.from(data.campaigns).slice(0, 2).join(', ') + (data.campaigns.size > 2 ? '...' : ''),
        sales: Math.round(data.sales),
        orders: Math.round(data.orders),
        avgPrice: data.orders > 0 ? Math.round(data.sales / data.orders) : 0,
        conversion: data.visitors > 0 ? parseFloat(((data.orders / data.visitors) * 100).toFixed(2)) : 0,
        visitors: Math.round(data.visitors),
        spend: Math.round(data.spend),
        campaigns: data.campaigns,
      }))
      .sort((a, b) => b.sales - a.sales);
    
    return result;
  }, [alwaysonRawData, rawData, skuData, startDate, endDate, channelId]);

  const roasRanking = useMemo(() => {
    return generateRoasRanking(filteredCampaigns);
  }, [filteredCampaigns]);

  const handleDateChange = (start: Date, end: Date) => {
    setStartDate(start);
    setEndDate(end);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center mx-auto mb-4">
            <RefreshCw className="w-6 h-6 text-white animate-spin" />
          </div>
          <p className="text-muted-foreground">加载数据中...</p>
          <p className="text-xs text-muted-foreground mt-2">正在从 Firebase 获取数据</p>
        </div>
      </div>
    );
  }

  // Render different views based on currentView
  const renderMainContent = () => {
    switch (currentView) {
      case 'ai-chat':
        return (
          <div className="h-[calc(100vh-56px)]">
            <AIChat 
              dailyData={filteredDailyData}
              campaigns={filteredCampaigns}
              skus={filteredSkuData}
              metrics={filteredMetrics ?? undefined}
              dateRange={filteredMetrics?.dateRange}
            />
          </div>
        );
      case 'products':
        return (
          <div className="flex flex-col items-center justify-center h-[calc(100vh-56px)] text-center">
            <Database className="w-16 h-16 text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">产品资料库</h3>
            <p className="text-muted-foreground">功能开发中，敬请期待...</p>
          </div>
        );
      case 'settings':
        return (
          <div className="flex flex-col items-center justify-center h-[calc(100vh-56px)] text-center">
            <BarChart3 className="w-16 h-16 text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">设置</h3>
            <p className="text-muted-foreground">功能开发中，敬请期待...</p>
          </div>
        );
      case 'dashboard':
      default:
        return (
          <main className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Error Alert */}
            {error && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3 animate-in fade-in-0 slide-in-from-top-2 duration-300">
                <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-yellow-800">{error}</p>
                  {stats && (
                    <p className="text-xs text-yellow-600 mt-1">
                      <Database className="w-3 h-3 inline mr-1" />
                      {stats.totalRecords} 条记录 · {stats.totalCampaigns} 个 Campaign · {stats.totalSkus} 个 SKU
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Stats Bar */}
            {stats?.dateRange && (
              <div className="flex items-center gap-4 text-sm animate-in fade-in-0 slide-in-from-bottom-2 duration-300">
                <span className="text-muted-foreground">数据范围：</span>
                <span className="font-medium">{stats.dateRange.start} ~ {stats.dateRange.end}</span>
                <span className="text-muted-foreground">|</span>
                <span className="text-muted-foreground">{stats.totalDays} 天</span>
                <span className="text-muted-foreground">|</span>
                <span className="text-muted-foreground">
                  {channelId === 'fb-cpas' ? filteredCampaigns.length : stats.totalCampaigns} 个 {channelId === 'fb-cpas' ? 'AlwaysOn Campaign' : 'Campaign'}
                </span>
                <span className="text-muted-foreground">|</span>
                <span className="text-muted-foreground">{channelId === 'fb-cpas' ? filteredSkuData.length : stats.totalSkus} 个 SKU</span>
              </div>
            )}

            {/* Metrics Cards */}
            {filteredMetrics && (
              <div className="transition-all duration-500 ease-in-out">
                <MetricCards metrics={filteredMetrics} skus={filteredSkuData} />
              </div>
            )}

            {/* Trend Chart */}
            {filteredDailyData.length > 0 && (
              <div className="transition-all duration-500 ease-in-out">
                <TrendChart data={filteredDailyData} channelId={channelId} />
              </div>
            )}

            {/* Campaign Table & ROAS Ranking */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 transition-all duration-500 ease-in-out">
              <div className="lg:col-span-2 transition-all duration-500 ease-in-out">
                <CampaignTable 
                  campaigns={filteredCampaigns}
                  startDate={startDate || new Date()}
                  endDate={endDate || new Date()}
                  channelId={channelId}
                  skuData={filteredSkuData}
                />
              </div>
              <div className="transition-all duration-500 ease-in-out">
                <RoasRankingCard rankings={roasRanking} channelId={channelId} skuData={filteredSkuData} />
              </div>
            </div>

            {/* SKU Performance */}
            <div className="transition-all duration-500 ease-in-out">
              <SkuPerformance skus={filteredSkuData} rawData={rawData} />
            </div>
          </main>
        );
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Sidebar */}
      <Sidebar
        currentView={currentView}
        onViewChange={setCurrentView}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        userEmail={currentUser?.email ?? undefined}
        onLogout={onLogout}
        lastSyncTime={lastSyncTime}
        brandName={brand?.name}
        brandLogo={brand?.logo}
        onBack={onBack}
      />
      
      {/* Main Area - with margin-left to account for fixed sidebar */}
      <div 
        className="flex-1 flex flex-col min-h-screen transition-all duration-300"
        style={{ marginLeft: sidebarCollapsed ? '64px' : '240px' }}
      >
        {/* Header - Only show for dashboard view */}
        {currentView === 'dashboard' && (
          <header className="sticky top-0 z-20 bg-white border-b border-border shadow-sm h-14">
            <div className="px-4 py-3 h-full">
              <div className="flex items-center justify-between h-full">
                {/* Left */}
                <div className="flex items-center gap-4">
                  {brand?.logo && (
                    <div className="w-8 h-8 rounded-lg overflow-hidden flex-shrink-0">
                      <Image 
                        src={brand.logo} 
                        alt={brand.name}
                        width={32}
                        height={32}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div>
                    <h1 className="font-semibold text-foreground text-sm">{brand?.name}</h1>
                    <p className="text-xs text-muted-foreground">{channel?.name}</p>
                  </div>
                </div>
                
                {/* Center - Date Selector */}
                {startDate && endDate && (
                  <div className="hidden md:flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <div className="w-[400px]">
                      <DateRangeSelector
                        startDate={startDate}
                        endDate={endDate}
                        onDateChange={handleDateChange}
                        minDate={minDate || undefined}
                        maxDate={maxDate || undefined}
                      />
                    </div>
                  </div>
                )}
                
                {/* Right */}
                <div className="flex items-center gap-3">
                  <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                    <span>已同步</span>
                    <span className="text-xs">
                      {format(lastSyncTime, 'HH:mm', { locale: zhCN })}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </header>
        )}
        
        {/* Main Content */}
        {renderMainContent()}
        
        {/* Footer - Only for dashboard view */}
        {currentView === 'dashboard' && (
          <footer className="bg-white border-t border-border py-4 shrink-0">
            <div className="px-4 flex items-center justify-between text-sm text-muted-foreground">
              <span>© 2026 SHD Thailand Project Dept 1. Internal Use.</span>
              <span className="text-xs">
                <Database className="w-3 h-3 inline mr-1" />
                Firebase Realtime Database
              </span>
            </div>
          </footer>
        )}
      </div>
    </div>
  );
}
