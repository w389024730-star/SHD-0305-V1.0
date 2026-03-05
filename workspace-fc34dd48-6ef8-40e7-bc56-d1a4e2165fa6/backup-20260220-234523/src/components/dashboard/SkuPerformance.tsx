'use client';

import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { AnimatedNumber, AnimatedHeight, formatNumber, formatCurrency } from '@/components/ui/AnimatedNumber';
import { SKU } from '@/lib/types';
import { Package, ShoppingBag, DollarSign, PieChart } from 'lucide-react';

interface TooltipProps {
  x: number;
  y: number;
  content: React.ReactNode;
  visible: boolean;
}

function Tooltip({ x, y, content, visible }: TooltipProps) {
  if (!visible) return null;
  
  return (
    <div
      className="fixed bg-slate-900 text-white text-sm px-3 py-2 rounded-lg shadow-lg pointer-events-none z-50"
      style={{ left: x + 10, top: y + 10, transform: 'translateY(-100%)' }}
    >
      {content}
    </div>
  );
}

// 环形进度条组件 - 带动画
function CircularProgress({ percentage, size = 60, strokeWidth = 6, color = '#3b82f6' }: { 
  percentage: number; 
  size?: number; 
  strokeWidth?: number;
  color?: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-semibold" style={{ color }}>{percentage.toFixed(1)}%</span>
      </div>
    </div>
  );
}

// 大型汇总环形图组件
function SummaryPieChart({ 
  data, 
  centerText, 
  centerSubText, 
  size = 200,
  onHover,
  onLeave
}: { 
  data: { name: string; percentage: number; color: string; sales: number }[];
  centerText?: string;
  centerSubText?: string;
  size?: number;
  onHover?: (index: number, x: number, y: number) => void;
  onLeave?: () => void;
}) {
  const strokeWidth = size === 280 ? 40 : 30;
  const radius = (size - strokeWidth) / 2;
  const center = size / 2;
  const innerRadius = radius - strokeWidth / 2;
  
  const paths = useMemo(() => {
    let cumulativePercentage = 0;
    
    return data.map((item) => {
      const startAngle = (cumulativePercentage / 100) * 2 * Math.PI;
      cumulativePercentage += item.percentage;
      const endAngle = (cumulativePercentage / 100) * 2 * Math.PI;
      
      const x1 = center + innerRadius * Math.cos(startAngle);
      const y1 = center + innerRadius * Math.sin(startAngle);
      const x2 = center + innerRadius * Math.cos(endAngle);
      const y2 = center + innerRadius * Math.sin(endAngle);
      
      const outerRadius = radius + strokeWidth / 2;
      const x3 = center + outerRadius * Math.cos(endAngle);
      const y3 = center + outerRadius * Math.sin(endAngle);
      const x4 = center + outerRadius * Math.cos(startAngle);
      const y4 = center + outerRadius * Math.sin(startAngle);
      
      const largeArcFlag = item.percentage > 50 ? 1 : 0;
      
      const pathData = [
        `M ${x1} ${y1}`,
        `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
        `L ${x3} ${y3}`,
        `A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 0 ${x4} ${y4}`,
        `Z`
      ].join(' ');
      
      return {
        ...item,
        pathData,
      };
    });
  }, [data, radius, center, innerRadius, strokeWidth]);
  
  const handleMouseEnter = (index: number, event: React.MouseEvent) => {
    if (onHover) {
      onHover(index, event.clientX, event.clientY);
    }
  };
  
  const handleMouseMove = (index: number, event: React.MouseEvent) => {
    if (onHover) {
      onHover(index, event.clientX, event.clientY);
    }
  };
  
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        {paths.map((item, index) => (
          <path
            key={index}
            d={item.pathData}
            fill={item.color}
            stroke="white"
            strokeWidth={1}
            className="transition-all duration-1000 ease-out hover:opacity-80 cursor-pointer"
            onMouseEnter={(e) => handleMouseEnter(index, e)}
            onMouseMove={(e) => handleMouseMove(index, e)}
            onMouseLeave={onLeave}
          />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-2xl font-bold text-foreground">{centerText || data.length}</span>
        <span className="text-xs text-muted-foreground">{centerSubText || 'SKU 总数'}</span>
      </div>
    </div>
  );
}

// 图例项组件
function LegendItem({ name, percentage, sales, color }: { 
  name: string; 
  percentage: number; 
  sales: number;
  color: string;
}) {
  return (
    <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/30 transition-colors group">
      <div 
        className="w-3 h-3 rounded-full transition-transform group-hover:scale-125" 
        style={{ backgroundColor: color }}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium truncate">{name}</span>
          <span className="text-sm font-semibold ml-2" style={{ color }}>
            {percentage.toFixed(1)}%
          </span>
        </div>
        <div className="text-xs text-muted-foreground mt-0.5">
          {formatCurrency(sales)}
        </div>
      </div>
    </div>
  );
}

interface SkuPerformanceProps {
  skus: SKU[];
  rawData?: Array<{
    campaign: string;
    date: string;
    purchases: number;
    sales: number;
    sku: string;
    spend: number;
    visitors: number;
  }>;
}

export function SkuPerformance({ skus, rawData = [] }: SkuPerformanceProps) {
  const [selectedSku, setSelectedSku] = useState<SKU | null>(null);
  const [hoveredPieIndex, setHoveredPieIndex] = useState<number | null>(null);
  const [hoveredPiePosition, setHoveredPiePosition] = useState<{ x: number; y: number } | null>(null);
  const [hoveredCampaignIndex, setHoveredCampaignIndex] = useState<number | null>(null);
  const [hoveredCampaignPosition, setHoveredCampaignPosition] = useState<{ x: number; y: number } | null>(null);

  // 计算总计
  const totals = useMemo(() => {
    const totalSales = skus.reduce((sum, s) => sum + s.sales, 0);
    const totalOrders = skus.reduce((sum, s) => sum + s.orders, 0);
    const avgPrice = totalOrders > 0 ? totalSales / totalOrders : 0;
    
    return {
      totalSales: Math.round(totalSales),
      totalOrders: Math.round(totalOrders),
      avgPrice: Math.round(avgPrice),
      totalSkus: skus.length,
    };
  }, [skus]);

  // Top 10 SKU with sales percentage and avgPrice
  const topSkus = useMemo(() => {
    return skus.slice(0, 10).map(sku => ({
      ...sku,
      salesPercentage: totals.totalSales > 0 ? (sku.sales / totals.totalSales) * 100 : 0,
      calculatedAvgPrice: sku.orders > 0 ? Math.round(sku.sales / sku.orders) : 0
    }));
  }, [skus, totals.totalSales]);

  // 饼图数据 - 所有SKU
  const pieData = useMemo(() => {
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1'];
    return skus.map((sku, index) => ({
      name: sku.name,
      percentage: totals.totalSales > 0 ? (sku.sales / totals.totalSales) * 100 : 0,
      sales: sku.sales,
      color: colors[index % colors.length]
    }));
  }, [skus, totals.totalSales]);

  // 计算选中SKU的Campaign占比
  const selectedSkuCampaigns = useMemo(() => {
    if (!selectedSku || rawData.length === 0) return [];
    
    const campaignMap = new Map<string, { sales: number; orders: number }>();
    
    rawData.forEach(item => {
      if (item.sku === selectedSku.name && item.campaign) {
        const existing = campaignMap.get(item.campaign) || { sales: 0, orders: 0 };
        existing.sales += item.sales;
        existing.orders += item.purchases;
        campaignMap.set(item.campaign, existing);
      }
    });
    
    const totalSales = Array.from(campaignMap.values()).reduce((sum, c) => sum + c.sales, 0);
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1'];
    
    return Array.from(campaignMap.entries())
      .map(([name, data], index) => ({
        name,
        sales: Math.round(data.sales),
        orders: data.orders,
        percentage: totalSales > 0 ? (data.sales / totalSales) * 100 : 0,
        color: colors[index % colors.length]
      }))
      .sort((a, b) => b.sales - a.sales);
  }, [selectedSku, rawData]);

  // 用于高度动画的依赖
  const skuIds = topSkus.map(s => s.id).join(',');

  if (skus.length === 0) {
    return (
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" />
            SKU 业绩透视
          </CardTitle>
          <CardDescription>暂无SKU数据</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" />
            SKU 业绩透视
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            共 {totals.totalSkus} 个 SKU · 数据按全局时间范围筛选
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 group">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground">总销售额</span>
              <DollarSign className="w-4 h-4 text-blue-500 transition-transform group-hover:scale-110" />
            </div>
            <div className="text-2xl font-semibold text-blue-500 tabular-nums">
              <AnimatedNumber value={totals.totalSales} format="currency" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 group">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground">总订单数</span>
              <ShoppingBag className="w-4 h-4 text-purple-500 transition-transform group-hover:scale-110" />
            </div>
            <div className="text-2xl font-semibold text-purple-500 tabular-nums">
              <AnimatedNumber value={totals.totalOrders} format="number" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 group">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground">平均客单价</span>
              <Package className="w-4 h-4 text-green-500 transition-transform group-hover:scale-110" />
            </div>
            <div className="text-2xl font-semibold text-green-500 tabular-nums">
              <AnimatedNumber value={totals.avgPrice} format="currency" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 group">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground">SKU 数量</span>
              <PieChart className="w-4 h-4 text-orange-500 transition-transform group-hover:scale-110" />
            </div>
            <div className="text-2xl font-semibold text-orange-500 tabular-nums">
              <AnimatedNumber value={totals.totalSkus} format="number" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* SKU List */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">SKU 销售排行</CardTitle>
          <CardDescription>按销售额排序，点击SKU名称查看Campaign分布</CardDescription>
        </CardHeader>
        <AnimatedHeight deps={[topSkus.length, skuIds]}>
          <CardContent>
            <div className="space-y-3">
              {topSkus.map((sku, index) => {
                const colors = ['#f59e0b', '#9ca3af', '#d97706', '#3b82f6', '#3b82f6', '#3b82f6', '#3b82f6', '#3b82f6', '#3b82f6', '#3b82f6'];
                const color = colors[Math.min(index, 9)];
                
                return (
                  <div 
                    key={sku.id}
                    className="flex items-center gap-4 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-sm group"
                  >
                    {/* Rank */}
                    <div className={`
                      w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-transform group-hover:scale-110
                      ${index === 0 ? 'bg-yellow-100 text-yellow-700' : 
                        index === 1 ? 'bg-gray-100 text-gray-600' :
                        index === 2 ? 'bg-orange-100 text-orange-600' :
                        'bg-muted text-muted-foreground'}
                    `}>
                      {index + 1}
                    </div>
                    
                    {/* SKU Info - Clickable */}
                    <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setSelectedSku(sku)}>
                      <div className="flex items-center gap-2">
                        <span className="font-medium truncate group-hover:text-primary transition-colors underline decoration-transparent group-hover:decoration-primary/30">{sku.name}</span>
                      </div>
                      <div className="text-xs text-muted-foreground truncate mt-0.5">
                        {sku.campaignName}
                      </div>
                    </div>
                    
                    {/* Sales */}
                    <div className="text-right">
                      <div className="font-semibold text-blue-500 tabular-nums transition-all duration-300">
                        {formatCurrency(sku.sales)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {sku.salesPercentage.toFixed(1)}% 占比
                      </div>
                    </div>
                    
                    {/* Orders */}
                    <div className="text-right w-16">
                      <div className="font-medium tabular-nums">{formatNumber(sku.orders)}</div>
                      <div className="text-xs text-muted-foreground">订单</div>
                    </div>
                    
                    {/* Avg Price */}
                    <div className="text-right w-20">
                      <div className="font-medium tabular-nums text-teal-600">{formatCurrency(sku.calculatedAvgPrice)}</div>
                      <div className="text-xs text-muted-foreground">客单价</div>
                    </div>
                    
                    {/* 销量占比环形图 */}
                    <div className="flex items-center justify-center">
                      <CircularProgress 
                        percentage={sku.salesPercentage} 
                        size={56} 
                        strokeWidth={5}
                        color={color}
                      />
                    </div>
                    
                    {/* Progress Bar */}
                    <div className="w-24 hidden sm:block">
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div 
                          className="h-full rounded-full transition-all duration-700 ease-out"
                          style={{ width: `${sku.salesPercentage}%`, backgroundColor: color }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {skus.length > 10 && (
              <div className="text-center py-4 text-sm text-muted-foreground">
                显示前 10 个，共 {skus.length} 个 SKU
              </div>
            )}
          </CardContent>
        </AnimatedHeight>
      </Card>

      {/* SKU 占比汇总仪表盘 */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">SKU 销售占比分布</CardTitle>
          <CardDescription>所有SKU销售额占比总览</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row items-center gap-8 p-4">
            <div className="flex-shrink-0">
              <SummaryPieChart 
                data={pieData}
                onHover={(index, x, y) => {
                  setHoveredPieIndex(index);
                  setHoveredPiePosition({ x, y });
                }}
                onLeave={() => {
                  setHoveredPieIndex(null);
                  setHoveredPiePosition(null);
                }}
              />
            </div>
            
            <div className="flex-1 w-full">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                {pieData.map((item, index) => (
                  <LegendItem 
                    key={index}
                    name={item.name}
                    percentage={item.percentage}
                    sales={item.sales}
                    color={item.color}
                  />
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tooltip */}
      {hoveredPieIndex !== null && hoveredPiePosition && (
        <Tooltip
          x={hoveredPiePosition.x}
          y={hoveredPiePosition.y}
          visible={true}
          content={
            <div>
              <div className="font-semibold mb-1">{pieData[hoveredPieIndex].name}</div>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">销售额:</span>
                <span className="font-medium">{formatCurrency(pieData[hoveredPieIndex].sales)}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">占比:</span>
                <span className="font-medium">{pieData[hoveredPieIndex].percentage.toFixed(2)}%</span>
              </div>
            </div>
          }
        />
      )}

      {/* SKU Campaign 详情弹窗 */}
      <Dialog open={!!selectedSku} onOpenChange={() => setSelectedSku(null)}>
        <DialogContent className="sm:max-w-[1200px] max-h-[90vh] overflow-y-auto">
          {selectedSku && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5 text-primary" />
                  {selectedSku.name}
                </DialogTitle>
                <DialogDescription>
                  SKU 的 Campaign 分布详情
                </DialogDescription>
              </DialogHeader>
              
              <div className="mt-6 space-y-6">
                {/* SKU 汇总指标 */}
                <div className="grid grid-cols-3 gap-6">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/30 dark:to-blue-900/20 rounded-xl p-5 text-center shadow-sm">
                    <div className="text-sm text-muted-foreground mb-2">销售额</div>
                    <div className="text-2xl font-bold text-blue-600 tabular-nums">
                      <AnimatedNumber value={selectedSku.sales} format="currency" />
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-950/30 dark:to-purple-900/20 rounded-xl p-5 text-center shadow-sm">
                    <div className="text-sm text-muted-foreground mb-2">订单数</div>
                    <div className="text-2xl font-bold text-purple-600 tabular-nums">
                      <AnimatedNumber value={selectedSku.orders} format="number" />
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-teal-50 to-teal-100/50 dark:from-teal-950/30 dark:to-teal-900/20 rounded-xl p-5 text-center shadow-sm">
                    <div className="text-sm text-muted-foreground mb-2">客单价</div>
                    <div className="text-2xl font-bold text-teal-600 tabular-nums">
                      <AnimatedNumber value={selectedSku.orders > 0 ? Math.round(selectedSku.sales / selectedSku.orders) : 0} format="currency" />
                    </div>
                  </div>
                </div>

                {/* Campaign 占比仪表盘 */}
                {selectedSkuCampaigns.length > 0 && (
                  <div className="flex flex-col lg:flex-row items-center gap-8 p-6 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900/50 dark:to-slate-800/30 rounded-xl">
                    <div className="flex-shrink-0">
                      <SummaryPieChart 
                        data={selectedSkuCampaigns} 
                        centerText={selectedSkuCampaigns.length.toString()}
                        centerSubText="Campaigns"
                        size={280}
                        onHover={(index, x, y) => {
                          setHoveredCampaignIndex(index);
                          setHoveredCampaignPosition({ x, y });
                        }}
                        onLeave={() => {
                          setHoveredCampaignIndex(null);
                          setHoveredCampaignPosition(null);
                        }}
                      />
                    </div>
                    
                    <div className="flex-1 w-full">
                      <div className="text-base font-semibold mb-4">Campaign 销售分布</div>
                      <div className="space-y-3">
                        {selectedSkuCampaigns.map((campaign, index) => (
                          <div 
                            key={index} 
                            className="flex items-center gap-4 p-3 rounded-lg hover:bg-white/80 dark:hover:bg-white/10 transition-colors shadow-sm"
                          >
                            <div 
                              className="w-4 h-4 rounded-full flex-shrink-0" 
                              style={{ backgroundColor: campaign.color }}
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <span className="text-base font-medium truncate">{campaign.name}</span>
                                <span className="text-base font-bold ml-2" style={{ color: campaign.color }}>
                                  {campaign.percentage.toFixed(1)}%
                                </span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                                <span>{formatCurrency(campaign.sales)}</span>
                                <span>·</span>
                                <span>{campaign.orders} 订单</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {selectedSkuCampaigns.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    暂无 Campaign 数据
                  </div>
                )}

                {/* Campaign Tooltip */}
                {hoveredCampaignIndex !== null && hoveredCampaignPosition && (
                  <Tooltip
                    x={hoveredCampaignPosition.x}
                    y={hoveredCampaignPosition.y}
                    visible={true}
                    content={
                      <div>
                        <div className="font-semibold mb-1">{selectedSkuCampaigns[hoveredCampaignIndex].name}</div>
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">销售额:</span>
                          <span className="font-medium">{formatCurrency(selectedSkuCampaigns[hoveredCampaignIndex].sales)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">占比:</span>
                          <span className="font-medium">{selectedSkuCampaigns[hoveredCampaignIndex].percentage.toFixed(2)}%</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">订单:</span>
                          <span className="font-medium">{selectedSkuCampaigns[hoveredCampaignIndex].orders}</span>
                        </div>
                      </div>
                    }
                  />
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
