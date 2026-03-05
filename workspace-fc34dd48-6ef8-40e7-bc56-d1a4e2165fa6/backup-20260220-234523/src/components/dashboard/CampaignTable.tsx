'use client';

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { AnimatedNumber, AnimatedHeight } from '@/components/ui/AnimatedNumber';
import { TrendChart } from './TrendChart';
import { Campaign, SKU } from '@/lib/types';
import { Search, ExternalLink, TrendingUp, TrendingDown, Package } from 'lucide-react';
import { format } from 'date-fns';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface CampaignTableProps {
  campaigns: Campaign[];
  startDate: Date;
  endDate: Date;
  channelId?: string;
  skuData?: SKU[];
}

interface SkuRankingItem extends SKU {
  rank: number;
  visitors: number;
  spend: number;
  campaigns: Set<string>;
}

type SortField = 'visitors' | 'spend' | 'purchases' | 'sales' | 'roas';
type SortOrder = 'asc' | 'desc';

function SortIcon({ field, currentField, order }: { field: SortField; currentField: SortField; order: SortOrder }) {
  if (currentField !== field) return null;
  return order === 'desc' 
    ? <TrendingDown className="w-3 h-3 inline ml-1" />
    : <TrendingUp className="w-3 h-3 inline ml-1" />;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

export function CampaignTable({ campaigns, startDate, endDate, channelId, skuData }: CampaignTableProps) {
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('sales');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [selectedSku, setSelectedSku] = useState<SkuRankingItem | null>(null);

  const isFbCpas = channelId === 'fb-cpas';

  const getCampaignStatus = (campaign: Campaign): 'active' | 'ended' => {
    if (campaign.dailyData && campaign.dailyData.length > 0) {
      const lastDayData = campaign.dailyData[campaign.dailyData.length - 1];
      return lastDayData.spend > 0 ? 'active' : 'ended';
    }
    return 'ended';
  };

  const filteredCampaigns = useMemo(() => {
    let filtered = campaigns.filter(c => 
      c.name.toLowerCase().includes(search.toLowerCase())
    );

    if (isFbCpas) {
      filtered = filtered.filter(c => 
        c.name.toLowerCase().includes('alwayson')
      );
    }

    filtered.sort((a, b) => {
      const aValue = a[sortField];
      const bValue = b[sortField];
      return sortOrder === 'desc' ? bValue - aValue : aValue - bValue;
    });

    return filtered;
  }, [campaigns, search, sortField, sortOrder, isFbCpas]);

  const skuRanking = useMemo(() => {
    if (!isFbCpas || !skuData) return [];
    
    return [...skuData]
      .sort((a, b) => b.sales - a.sales)
      .map((sku, index) => ({
        ...sku,
        rank: index + 1,
        visitors: sku.visitors || 0,
        spend: sku.spend || 0,
        campaigns: sku.campaigns || new Set<string>(),
      }));
  }, [skuData, isFbCpas]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const campaignIds = filteredCampaigns.map(c => c.id).join(',');

  if (isFbCpas) {
    return (
      <>
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <CardTitle className="text-lg">AlwaysOn SKU 排行</CardTitle>
                <CardDescription>
                  时间范围：{format(startDate, 'yyyy/MM/dd')} - {format(endDate, 'yyyy/MM/dd')}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          
          <AnimatedHeight deps={[skuRanking.length]}>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50 hover:bg-muted/50">
                      <TableHead className="w-12 text-center">#</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead className="text-right">访客</TableHead>
                      <TableHead className="text-right">花费</TableHead>
                      <TableHead className="text-right">购物</TableHead>
                      <TableHead className="text-right">Sales</TableHead>
                      <TableHead className="text-right">ROAS</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {skuRanking.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                          暂无数据
                        </TableCell>
                      </TableRow>
                    ) : (
                      skuRanking.map((sku) => (
                        <TableRow 
                          key={sku.id}
                          className="cursor-pointer hover:bg-muted/30 transition-colors"
                          onClick={() => setSelectedSku(sku)}
                        >
                          <TableCell className="text-center text-muted-foreground font-medium">
                            {sku.rank}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Package className="w-4 h-4 text-muted-foreground" />
                              <span className="font-medium text-primary hover:underline">
                                {sku.name}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            <AnimatedNumber value={sku.visitors} />
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            <AnimatedNumber value={sku.spend} format="currency" />
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            <AnimatedNumber value={sku.orders} />
                          </TableCell>
                          <TableCell className="text-right tabular-nums font-medium text-blue-500">
                            <AnimatedNumber value={sku.sales} format="currency" />
                          </TableCell>
                          <TableCell className="text-right tabular-nums font-semibold text-green-600">
                            <AnimatedNumber value={sku.spend > 0 ? sku.sales / sku.spend : 0} format="decimal" />
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
              
              <div className="mt-4 pt-4 border-t border-border/50 text-sm text-muted-foreground flex items-center justify-between">
                <span>共 {skuRanking.length} 个 SKU</span>
                <span className="text-xs">点击行查看详情</span>
              </div>
            </CardContent>
          </AnimatedHeight>
        </Card>

        <Dialog open={!!selectedSku} onOpenChange={() => setSelectedSku(null)}>
          <DialogContent className="sm:max-w-[1200px] max-h-[90vh] overflow-y-auto">
            {selectedSku && (
              <>
                <DialogHeader>
                  <DialogTitle className="text-xl flex items-center gap-2">
                    <Package className="w-5 h-5" />
                    {selectedSku.name}
                  </DialogTitle>
                  <DialogDescription>
                    SKU 排名 #{selectedSku.rank}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-6 mt-6">
                  <div className="grid grid-cols-5 gap-4">
                    <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800/50 dark:to-slate-900/30 rounded-xl p-5 text-center hover:shadow-md transition-all border-2 border-slate-200/50 dark:border-slate-700/50">
                      <div className="text-sm text-muted-foreground mb-2">访客</div>
                      <div className="text-2xl font-bold tabular-nums p-2 bg-white/50 dark:bg-black/10 rounded-lg border border-slate-200/30 dark:border-slate-700/30">
                        <AnimatedNumber value={selectedSku.visitors} />
                      </div>
                    </div>
                    <div className="bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-950/30 dark:to-amber-900/20 rounded-xl p-5 text-center hover:shadow-md transition-all border-2 border-amber-200/50 dark:border-amber-700/50">
                      <div className="text-sm text-muted-foreground mb-2">花费</div>
                      <div className="text-2xl font-bold tabular-nums text-amber-600 p-2 bg-white/50 dark:bg-black/10 rounded-lg border border-amber-200/30 dark:border-amber-700/30">
                        <AnimatedNumber value={selectedSku.spend} format="currency" />
                      </div>
                    </div>
                    <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-950/30 dark:to-purple-900/20 rounded-xl p-5 text-center hover:shadow-md transition-all border-2 border-purple-200/50 dark:border-purple-700/50">
                      <div className="text-sm text-muted-foreground mb-2">购物</div>
                      <div className="text-2xl font-bold tabular-nums text-purple-600 p-2 bg-white/50 dark:bg-black/10 rounded-lg border border-purple-200/30 dark:border-purple-700/30">
                        <AnimatedNumber value={selectedSku.orders} />
                      </div>
                    </div>
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/30 dark:to-blue-900/20 rounded-xl p-5 text-center hover:shadow-md transition-all border-2 border-blue-200/50 dark:border-blue-700/50">
                      <div className="text-sm text-muted-foreground mb-2">Sales</div>
                      <div className="text-2xl font-bold tabular-nums text-blue-600 p-2 bg-white/50 dark:bg-black/10 rounded-lg border border-blue-200/30 dark:border-blue-700/30">
                        <AnimatedNumber value={selectedSku.sales} format="currency" />
                      </div>
                    </div>
                    <div className="bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-950/30 dark:to-green-900/20 rounded-xl p-5 text-center hover:shadow-md transition-all border-2 border-green-200/50 dark:border-green-700/50">
                      <div className="text-sm text-muted-foreground mb-2">ROAS</div>
                      <div className="text-2xl font-bold tabular-nums text-green-600 p-2 bg-white/50 dark:bg-black/10 rounded-lg border border-green-200/30 dark:border-green-700/30">
                        <AnimatedNumber value={selectedSku.spend > 0 ? selectedSku.sales / selectedSku.spend : 0} format="decimal" />
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-muted/30 rounded-lg p-4">
                    <h4 className="font-medium mb-2">关联 Campaigns</h4>
                    <div className="text-sm text-muted-foreground">
                      {selectedSku.campaigns?.size || 0} 个 Campaign
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {Array.from(selectedSku.campaigns || []).slice(0, 10).map((campaign, i) => (
                        <span key={i} className="px-2 py-1 bg-background rounded text-xs">
                          {campaign}
                        </span>
                      ))}
                      {(selectedSku.campaigns?.size || 0) > 10 && (
                        <span className="px-2 py-1 bg-muted rounded text-xs">
                          +{(selectedSku.campaigns?.size || 0) - 10} 更多
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <>
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="text-lg">Campaign 排行</CardTitle>
              <CardDescription>
                时间范围：{format(startDate, 'yyyy/MM/dd')} - {format(endDate, 'yyyy/MM/dd')}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="搜索 Campaign..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 w-[200px]"
                />
              </div>
              <Select value={sortField} onValueChange={(v) => setSortField(v as SortField)}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="排序方式" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sales">按 Sales</SelectItem>
                  <SelectItem value="roas">按 ROAS</SelectItem>
                  <SelectItem value="spend">按 Spend</SelectItem>
                  <SelectItem value="visitors">按访客</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        
        <AnimatedHeight deps={[filteredCampaigns.length, campaignIds]}>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50 hover:bg-muted/50">
                    <TableHead className="w-12 text-center">#</TableHead>
                    <TableHead>Campaign</TableHead>
                    <TableHead 
                      className="text-right cursor-pointer hover:text-foreground"
                      onClick={() => handleSort('visitors')}
                    >
                      访客 <SortIcon field="visitors" currentField={sortField} order={sortOrder} />
                    </TableHead>
                    <TableHead 
                      className="text-right cursor-pointer hover:text-foreground"
                      onClick={() => handleSort('spend')}
                    >
                      花费 <SortIcon field="spend" currentField={sortField} order={sortOrder} />
                    </TableHead>
                    <TableHead 
                      className="text-right cursor-pointer hover:text-foreground"
                      onClick={() => handleSort('purchases')}
                    >
                      购物 <SortIcon field="purchases" currentField={sortField} order={sortOrder} />
                    </TableHead>
                    <TableHead 
                      className="text-right cursor-pointer hover:text-foreground"
                      onClick={() => handleSort('sales')}
                    >
                      Sales <SortIcon field="sales" currentField={sortField} order={sortOrder} />
                    </TableHead>
                    <TableHead 
                      className="text-right cursor-pointer hover:text-foreground"
                      onClick={() => handleSort('roas')}
                    >
                      ROAS <SortIcon field="roas" currentField={sortField} order={sortOrder} />
                    </TableHead>
                    <TableHead className="text-center w-28">状态</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCampaigns.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                        暂无数据
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredCampaigns.map((campaign, index) => {
                      const status = getCampaignStatus(campaign);
                      const isActive = status === 'active';
                      
                      return (
                        <TableRow 
                          key={campaign.id}
                          className="cursor-pointer hover:bg-muted/30 transition-colors"
                          onClick={() => setSelectedCampaign(campaign)}
                        >
                          <TableCell className="text-center text-muted-foreground font-medium">
                            {index + 1}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-primary hover:underline">
                                {campaign.name}
                              </span>
                              <ExternalLink className="w-3 h-3 text-muted-foreground" />
                            </div>
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            <AnimatedNumber value={campaign.visitors} />
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            <AnimatedNumber value={campaign.spend} format="currency" />
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            <AnimatedNumber value={campaign.purchases} />
                          </TableCell>
                          <TableCell className="text-right tabular-nums font-medium text-blue-500">
                            <AnimatedNumber value={campaign.sales} format="currency" />
                          </TableCell>
                          <TableCell className="text-right tabular-nums font-semibold text-green-600">
                            <AnimatedNumber value={campaign.roas} format="decimal" />
                          </TableCell>
                          <TableCell className="text-center" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-center gap-2">
                              <Switch 
                                checked={isActive}
                                className="data-[state=checked]:bg-green-500 data-[state=unchecked]:bg-gray-300"
                              />
                              <span className={`text-xs font-medium ${isActive ? 'text-green-600' : 'text-gray-500'}`}>
                                {isActive ? '投放中' : '已关闭'}
                              </span>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
            
            <div className="mt-4 pt-4 border-t border-border/50 text-sm text-muted-foreground flex items-center justify-between">
              <span>共 {filteredCampaigns.length} 个 Campaign</span>
              <span className="text-xs">点击行查看详情</span>
            </div>
          </CardContent>
        </AnimatedHeight>
      </Card>

      <Dialog open={!!selectedCampaign} onOpenChange={() => setSelectedCampaign(null)}>
        <DialogContent className="sm:max-w-[1200px] max-h-[90vh] overflow-y-auto">
          {selectedCampaign && (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl">{selectedCampaign.name}</DialogTitle>
                <DialogDescription>
                  {selectedCampaign.dateRange.start} - {selectedCampaign.dateRange.end}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6 mt-6">
                <div className="grid grid-cols-5 gap-4">
                  <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800/50 dark:to-slate-900/30 rounded-xl p-5 text-center hover:shadow-md transition-all border-2 border-slate-200/50 dark:border-slate-700/50">
                    <div className="text-sm text-muted-foreground mb-2">访客</div>
                    <div className="text-2xl font-bold tabular-nums p-2 bg-white/50 dark:bg-black/10 rounded-lg border border-slate-200/30 dark:border-slate-700/30">
                      <AnimatedNumber value={selectedCampaign.visitors} />
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-950/30 dark:to-amber-900/20 rounded-xl p-5 text-center hover:shadow-md transition-all border-2 border-amber-200/50 dark:border-amber-700/50">
                    <div className="text-sm text-muted-foreground mb-2">花费</div>
                    <div className="text-2xl font-bold tabular-nums text-amber-600 p-2 bg-white/50 dark:bg-black/10 rounded-lg border border-amber-200/30 dark:border-amber-700/30">
                      <AnimatedNumber value={selectedCampaign.spend} format="currency" />
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-950/30 dark:to-purple-900/20 rounded-xl p-5 text-center hover:shadow-md transition-all border-2 border-purple-200/50 dark:border-purple-700/50">
                    <div className="text-sm text-muted-foreground mb-2">购物</div>
                    <div className="text-2xl font-bold tabular-nums text-purple-600 p-2 bg-white/50 dark:bg-black/10 rounded-lg border border-purple-200/30 dark:border-purple-700/30">
                      <AnimatedNumber value={selectedCampaign.purchases} />
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/30 dark:to-blue-900/20 rounded-xl p-5 text-center hover:shadow-md transition-all border-2 border-blue-200/50 dark:border-blue-700/50">
                    <div className="text-sm text-muted-foreground mb-2">Sales</div>
                    <div className="text-2xl font-bold tabular-nums text-blue-600 p-2 bg-white/50 dark:bg-black/10 rounded-lg border border-blue-200/30 dark:border-blue-700/30">
                      <AnimatedNumber value={selectedCampaign.sales} format="currency" />
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-950/30 dark:to-green-900/20 rounded-xl p-5 text-center hover:shadow-md transition-all border-2 border-green-200/50 dark:border-green-700/50">
                    <div className="text-sm text-muted-foreground mb-2">ROAS</div>
                    <div className="text-2xl font-bold tabular-nums text-green-600 p-2 bg-white/50 dark:bg-black/10 rounded-lg border border-green-200/30 dark:border-green-700/30">
                      <AnimatedNumber value={selectedCampaign.roas} format="decimal" />
                    </div>
                  </div>
                </div>
                <TrendChart 
                  data={selectedCampaign.dailyData}
                  title="Campaign 趋势"
                  description="单个Campaign的数据趋势"
                />
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
