'use client';

import React, { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { SKU } from '@/lib/types';
import { 
  TrendingUp, 
  ShoppingCart,
  BarChart2,
  DollarSign,
  Users
} from 'lucide-react';

function ThaiBahtIcon({ className }: { className?: string }) {
  return (
    <svg 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
      className={className}
    >
      <path d="M9 4h6a3 3 0 0 1 0 6H9V4z" />
      <path d="M9 10h7a3 3 0 0 1 0 6H9v-6z" />
      <path d="M9 16h7a3 3 0 0 1 0 6H9v-6z" />
      <path d="M8 4v20" />
    </svg>
  );
}

function SummaryPieChart({ data, centerText, centerSubText, size = 200 }: { 
  data: { name: string; percentage: number; color: string }[];
  centerText?: string;
  centerSubText?: string;
  size?: number;
}) {
  const strokeWidth = size === 280 ? 40 : 30;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  
  const arcsData = useMemo(() => {
    return data.reduce<Array<{ name: string; percentage: number; color: string; strokeDasharray: number; strokeDashoffset: number }>>((acc, item, index) => {
      const strokeDasharray = (item.percentage / 100) * circumference;
      const previousOffset = index === 0 ? 0 : acc[index - 1].strokeDashoffset - acc[index - 1].strokeDasharray;
      
      acc.push({
        ...item,
        strokeDasharray,
        strokeDashoffset: previousOffset,
      });
      return acc;
    }, []);
  }, [data, circumference]);
  
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#f3f4f6"
          strokeWidth={strokeWidth}
        />
        {arcsData.map((item, index) => (
          <circle
            key={index}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={item.color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${item.strokeDasharray} ${circumference - item.strokeDasharray}`}
            strokeDashoffset={item.strokeDashoffset}
            strokeLinecap="butt"
            className="transition-all duration-1000 ease-out"
          />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-foreground">{centerText || data.length}</span>
        <span className="text-xs text-muted-foreground">{centerSubText || 'SKU 总数'}</span>
      </div>
    </div>
  );
}

function LegendItem({ name, percentage, value, color, format }: { 
  name: string; 
  percentage: number; 
  value: number;
  color: string;
  format: 'currency' | 'number' | 'decimal';
}) {
  const formatValue = (val: number) => {
    if (format === 'currency') {
      return `฿${val.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
    }
    if (format === 'decimal') {
      return val.toFixed(2);
    }
    return val.toLocaleString();
  };
  
  const showPercentage = format !== 'decimal' && percentage > 0;
  
  return (
    <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/30 transition-colors group">
      <div 
        className="w-3 h-3 rounded-full transition-transform group-hover:scale-125" 
        style={{ backgroundColor: color }}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium truncate">{name}</span>
          {showPercentage && (
            <span className="text-sm font-semibold ml-2" style={{ color }}>
              {percentage.toFixed(1)}%
            </span>
          )}
        </div>
        <div className="text-xs text-muted-foreground mt-0.5">
          {formatValue(value)}
        </div>
      </div>
    </div>
  );
}

interface Metric {
  label: string;
  labelEn: string;
  value: number;
  format: 'number' | 'currency' | 'decimal';
  icon: React.ReactNode;
  color: string;
  clickable?: boolean;
  metricKey?: 'sales' | 'spend' | 'orders' | 'visitors' | 'roas' | 'avgPrice';
}

interface MetricCardsProps {
  metrics: {
    totalSales: number;
    totalSpend: number;
    overallRoas: number;
    totalOrders: number;
    totalVisitors: number;
    avgCpa: number;
    avgPrice?: number;
  };
  skus?: SKU[];
}

export function MetricCards({ metrics, skus = [] }: MetricCardsProps) {
  const [selectedMetric, setSelectedMetric] = useState<'sales' | 'spend' | 'orders' | 'visitors' | 'roas' | 'avgPrice' | null>(null);
  
  const avgPrice = metrics.avgPrice ?? (metrics.totalOrders > 0 ? Math.round(metrics.totalSales / metrics.totalOrders) : 0);

  const metricList: Metric[] = [
    {
      label: '历史总销售额',
      labelEn: 'SALES',
      value: metrics.totalSales,
      format: 'currency',
      icon: <ThaiBahtIcon className="w-5 h-5" />,
      color: 'text-blue-500',
      clickable: true,
      metricKey: 'sales',
    },
    {
      label: '总广告花费',
      labelEn: 'SPEND',
      value: metrics.totalSpend,
      format: 'currency',
      icon: <BarChart2 className="w-5 h-5" />,
      color: 'text-slate-600',
      clickable: true,
      metricKey: 'spend',
    },
    {
      label: '整体投产比',
      labelEn: 'ROAS',
      value: metrics.overallRoas,
      format: 'decimal',
      icon: <TrendingUp className="w-5 h-5" />,
      color: 'text-green-500',
      clickable: true,
      metricKey: 'roas',
    },
    {
      label: '总订单数',
      labelEn: 'ORDERS',
      value: metrics.totalOrders,
      format: 'number',
      icon: <ShoppingCart className="w-5 h-5" />,
      color: 'text-purple-500',
      clickable: true,
      metricKey: 'orders',
    },
    {
      label: '客单价',
      labelEn: 'AVG PRICE',
      value: avgPrice,
      format: 'currency',
      icon: <DollarSign className="w-5 h-5" />,
      color: 'text-teal-500',
      clickable: true,
      metricKey: 'avgPrice',
    },
    {
      label: '访客数量',
      labelEn: 'VISITOR',
      value: metrics.totalVisitors,
      format: 'number',
      icon: <Users className="w-5 h-5" />,
      color: 'text-pink-500',
      clickable: true,
      metricKey: 'visitors',
    },
  ];

  const pieData = useMemo(() => {
    if (!selectedMetric || skus.length === 0) return [];
    
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1'];
    
    const skuValues: { name: string; value: number }[] = [];
    
    skus.forEach(sku => {
      let value = 0;
      switch (selectedMetric) {
        case 'sales':
          value = sku.sales;
          break;
        case 'spend':
          value = sku.spend || 0;
          break;
        case 'orders':
          value = sku.orders;
          break;
        case 'visitors':
          value = sku.visitors || 0;
          break;
        case 'roas':
          const roasSpend = sku.spend || 0;
          value = roasSpend > 0 ? sku.sales / roasSpend : 0;
          break;
        case 'avgPrice':
          value = sku.orders > 0 ? sku.sales / sku.orders : 0;
          break;
        default:
          value = sku.sales;
      }
      skuValues.push({ name: sku.name, value });
    });
    
    if (selectedMetric === 'roas' || selectedMetric === 'avgPrice') {
      return skuValues
        .map((item, index) => ({
          name: item.name,
          percentage: 0,
          value: item.value,
          color: colors[index % colors.length]
        }))
        .sort((a, b) => b.value - a.value);
    }
    
    const total = skuValues.reduce((sum, item) => sum + item.value, 0);
    
    return skuValues
      .map((item, index) => ({
        name: item.name,
        percentage: total > 0 ? (item.value / total) * 100 : 0,
        value: item.value,
        color: colors[index % colors.length]
      }))
      .sort((a, b) => b.value - a.value);
  }, [selectedMetric, skus]);

  const getMetricTitle = () => {
    switch (selectedMetric) {
      case 'sales': return '销售额 SKU 占比';
      case 'spend': return '广告花费 SKU 占比';
      case 'orders': return '订单数 SKU 占比';
      case 'visitors': return '访客数 SKU 占比';
      case 'roas': return '各 SKU 平均 ROAS';
      case 'avgPrice': return '各 SKU 平均客单价';
      default: return 'SKU 占比';
    }
  };

  const getValueFormat = (): 'currency' | 'number' | 'decimal' => {
    if (selectedMetric === 'sales' || selectedMetric === 'spend' || selectedMetric === 'avgPrice') return 'currency';
    if (selectedMetric === 'roas') return 'decimal';
    return 'number';
  };

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 transition-all duration-300 ease-in-out">
        {metricList.map((metric, index) => (
          <Card 
            key={index} 
            className={`border-0 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group ${metric.clickable ? 'cursor-pointer' : 'cursor-default'}`}
            onClick={() => metric.clickable && metric.metricKey && setSelectedMetric(metric.metricKey)}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-muted-foreground font-medium">
                  {metric.labelEn}
                </span>
                <div className={`${metric.color} transition-transform duration-300 group-hover:scale-110`}>
                  {metric.icon}
                </div>
              </div>
              <div className="space-y-1">
                <div className={`text-2xl font-semibold tabular-nums ${metric.color}`}>
                  <AnimatedNumber value={metric.value} format={metric.format} />
                </div>
                <div className="text-xs text-muted-foreground">
                  {metric.label}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!selectedMetric} onOpenChange={() => setSelectedMetric(null)}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{getMetricTitle()}</DialogTitle>
            <DialogDescription>
              {selectedMetric === 'roas' || selectedMetric === 'avgPrice' 
                ? '各 SKU 的平均数值' 
                : '点击指标卡片查看各 SKU 的占比分布'}
            </DialogDescription>
          </DialogHeader>
          
          {pieData.length > 0 && (
            <div className="flex flex-col md:flex-row items-center gap-8 p-4">
              {(selectedMetric === 'roas' || selectedMetric === 'avgPrice') ? (
                <div className="flex-1 w-full">
                  <div className="space-y-3">
                    {pieData.map((item, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div 
                          className="w-3 h-3 rounded-full flex-shrink-0" 
                          style={{ backgroundColor: item.color }}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium truncate">{item.name}</span>
                            <span className="text-sm font-semibold" style={{ color: item.color }}>
                              {selectedMetric === 'roas' 
                                ? item.value.toFixed(2) 
                                : `฿${Math.round(item.value).toLocaleString()}`}
                            </span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-2">
                            <div 
                              className="h-2 rounded-full transition-all duration-500"
                              style={{ 
                                width: `${(item.value / pieData[0].value) * 100}%`,
                                backgroundColor: item.color 
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex-shrink-0">
                    <SummaryPieChart 
                      data={pieData} 
                      centerText={pieData.length.toString()}
                      centerSubText="SKU"
                      size={240}
                    />
                  </div>
                  
                  <div className="flex-1 w-full max-h-[400px] overflow-y-auto">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                      {pieData.map((item, index) => (
                        <LegendItem 
                          key={index}
                          name={item.name}
                          percentage={item.percentage}
                          value={item.value}
                          color={item.color}
                          format={getValueFormat()}
                        />
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
