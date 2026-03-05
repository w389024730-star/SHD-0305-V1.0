'use client';

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { DailyData } from '@/lib/types';
import { format, parseISO, differenceInDays, addDays, subDays } from 'date-fns';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface PeriodComparisonChartProps {
  data: DailyData[];
  title?: string;
  description?: string;
  defaultPeriodDays?: number;
}

type MetricType = 'sales' | 'spend' | 'roas' | 'purchases';

interface MetricInfo {
  value: MetricType;
  label: string;
  color: string;
  format: (val: number) => string;
}

const metrics: MetricInfo[] = [
  { 
    value: 'sales', 
    label: '销售额', 
    color: '#1890ff',
    format: (val) => `฿${val.toLocaleString()}`
  },
  { 
    value: 'spend', 
    label: '广告花费', 
    color: '#fa8c16',
    format: (val) => `฿${val.toLocaleString()}`
  },
  { 
    value: 'roas', 
    label: 'ROAS', 
    color: '#52c41a',
    format: (val) => val.toFixed(2)
  },
  { 
    value: 'purchases', 
    label: '订单数', 
    color: '#722ed1',
    format: (val) => val.toLocaleString()
  },
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    value: number;
    dataKey: string;
    color: string;
    payload: {
      label: string;
      periodIndex: number;
      isLatest: boolean;
      dateRange: string;
      changes: Record<MetricType, number | undefined>;
    };
  }>;
  selectedMetrics: MetricType[];
  metricInfos: MetricInfo[];
}

function CustomTooltip({ active, payload, selectedMetrics, metricInfos }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white border border-border rounded-lg shadow-lg p-3 min-w-[200px]">
        <p className="text-xs text-muted-foreground mb-1">{data.dateRange}</p>
        <p className="text-sm font-semibold mb-2">
          {data.label}
          {data.isLatest && (
            <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">
              最新
            </span>
          )}
        </p>
        <div className="space-y-2">
          {payload.map((item, index) => {
            const metricInfo = metricInfos.find(m => m.value === item.dataKey);
            if (!metricInfo) return null;
            const change = data.changes[item.dataKey as MetricType];
            return (
              <div key={index} className="flex flex-col">
                <div className="flex items-center justify-between gap-4 text-sm">
                  <span className="text-muted-foreground">{metricInfo.label}</span>
                  <span className="font-medium tabular-nums" style={{ color: item.color }}>
                    {metricInfo.format(item.value)}
                  </span>
                </div>
                {change !== undefined && (
                  <div className={`text-xs flex items-center justify-end gap-1 ${change >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                    {change >= 0 ? (
                      <>
                        <TrendingUp className="w-3 h-3" />
                        <span>环比 +{change.toFixed(1)}%</span>
                      </>
                    ) : (
                      <>
                        <TrendingDown className="w-3 h-3" />
                        <span>环比 {change.toFixed(1)}%</span>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }
  return null;
}

export function PeriodComparisonChart({ 
  data, 
  title = '周期对比',
  description = '按周期对比关键指标',
  defaultPeriodDays = 7
}: PeriodComparisonChartProps) {
  // 周期长度选择
  const [periodDays, setPeriodDays] = useState(defaultPeriodDays);
  const [inputValue, setInputValue] = useState(defaultPeriodDays.toString());
  
  // 多选指标，最少1个，最多3个
  const [selectedMetrics, setSelectedMetrics] = useState<MetricType[]>(['sales']);

  // 处理周期长度输入
  const handlePeriodChange = (value: string) => {
    setInputValue(value);
    const num = parseInt(value);
    if (!isNaN(num) && num >= 1 && num <= 365) {
      setPeriodDays(num);
    }
  };

  const toggleMetric = (metric: MetricType) => {
    if (selectedMetrics.includes(metric)) {
      // 如果只有一个选中，不能取消
      if (selectedMetrics.length === 1) return;
      setSelectedMetrics(selectedMetrics.filter(m => m !== metric));
    } else {
      // 最多选3个
      if (selectedMetrics.length >= 3) return;
      setSelectedMetrics([...selectedMetrics, metric]);
    }
  };

  // 获取选中的指标信息
  const selectedMetricInfos = useMemo(() => {
    return selectedMetrics.map(m => metrics.find(metric => metric.value === m)!);
  }, [selectedMetrics]);

  // 按周期分组数据
  const { chartData, latestPeriodData } = useMemo(() => {
    if (!data || data.length === 0) return { chartData: [], latestPeriodData: null };

    // 按日期排序
    const sortedData = [...data].sort((a, b) => a.date.localeCompare(b.date));
    
    // 获取数据的开始和结束日期
    const dataStartDate = parseISO(sortedData[0].date);
    const dataEndDate = parseISO(sortedData[sortedData.length - 1].date);
    const totalDays = differenceInDays(dataEndDate, dataStartDate) + 1;
    
    // 计算周期数：最后一天为基准，往前按周期长度划分
    // 确保最后一个周期长度正好是 periodDays
    const periodCount = Math.ceil(totalDays / periodDays);
    
    // 计算第一个周期的开始日期（确保每个周期都是 periodDays 天）
    const totalPeriodDays = periodCount * periodDays;
    const firstPeriodStart = subDays(dataEndDate, totalPeriodDays - 1);
    
    const periods: Array<{
      label: string;
      periodIndex: number;
      dateRange: string;
      isLatest: boolean;
      sales: number;
      spend: number;
      roas: number;
      purchases: number;
      changes: Record<MetricType, number | undefined>;
    }> = [];

    for (let i = 0; i < periodCount; i++) {
      const periodStart = addDays(firstPeriodStart, i * periodDays);
      const periodEnd = addDays(periodStart, periodDays - 1);
      
      // 过滤该周期内的数据
      const periodData = sortedData.filter(item => {
        const date = parseISO(item.date);
        return date >= periodStart && date <= periodEnd;
      });

      // 只添加有数据的周期
      if (periodData.length > 0) {
        // 聚合指标值
        const totalSales = periodData.reduce((sum, d) => sum + d.sales, 0);
        const totalSpend = periodData.reduce((sum, d) => sum + d.spend, 0);
        const totalPurchases = periodData.reduce((sum, d) => sum + d.purchases, 0);
        const periodRoas = totalSpend > 0 ? parseFloat((totalSales / totalSpend).toFixed(2)) : 0;
        
        periods.push({
          label: `P${i + 1}`,
          periodIndex: i + 1,
          dateRange: `${format(periodStart, 'MM/dd')}-${format(periodEnd, 'MM/dd')}`,
          isLatest: i === periodCount - 1,
          sales: Math.round(totalSales),
          spend: Math.round(totalSpend),
          roas: periodRoas,
          purchases: Math.round(totalPurchases),
          changes: {
            sales: undefined,
            spend: undefined,
            roas: undefined,
            purchases: undefined,
          },
        });
      }
    }

    // 计算环比变化
    for (let i = 1; i < periods.length; i++) {
      const current = periods[i];
      const previous = periods[i - 1];
      
      current.changes = {
        sales: previous.sales !== 0 ? ((current.sales - previous.sales) / previous.sales) * 100 : undefined,
        spend: previous.spend !== 0 ? ((current.spend - previous.spend) / previous.spend) * 100 : undefined,
        roas: previous.roas !== 0 ? ((current.roas - previous.roas) / previous.roas) * 100 : undefined,
        purchases: previous.purchases !== 0 ? ((current.purchases - previous.purchases) / previous.purchases) * 100 : undefined,
      };
    }

    // 最新周期数据
    const latestData = periods.length > 0 ? periods[periods.length - 1] : null;
    const previousData = periods.length > 1 ? periods[periods.length - 2] : null;
    
    let latestPeriodDataWithChange: {
      sales: { value: number; change?: number };
      spend: { value: number; change?: number };
      roas: { value: number; change?: number };
      purchases: { value: number; change?: number };
    } | null = null;
    
    if (latestData) {
      latestPeriodDataWithChange = {
        sales: { 
          value: latestData.sales,
          change: latestData.changes.sales
        },
        spend: { 
          value: latestData.spend,
          change: latestData.changes.spend
        },
        roas: { 
          value: latestData.roas,
          change: latestData.changes.roas
        },
        purchases: { 
          value: latestData.purchases,
          change: latestData.changes.purchases
        },
      };
    }

    return { chartData: periods, latestPeriodData: latestPeriodDataWithChange };
  }, [data, periodDays]);

  const formatYAxis = (value: number) => {
    if (value >= 1000) {
      return `${(value / 1000).toFixed(0)}K`;
    }
    return value.toString();
  };

  if (chartData.length === 0) {
    return (
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[200px] flex items-center justify-center text-muted-foreground">
            暂无数据
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle className="text-lg">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {/* 周期长度选择 */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">周期长度:</span>
              <Input
                type="number"
                value={inputValue}
                onChange={(e) => handlePeriodChange(e.target.value)}
                className="w-[60px] h-7 text-xs text-center"
                min={1}
                max={365}
              />
              <span className="text-xs text-muted-foreground">天</span>
            </div>
            
            {/* 指标选择按钮 */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {metrics.map((metric) => {
                const isSelected = selectedMetrics.includes(metric.value);
                return (
                  <Button
                    key={metric.value}
                    variant={isSelected ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => toggleMetric(metric.value)}
                    className={`h-7 px-2.5 text-xs transition-all ${
                      isSelected 
                        ? 'text-white' 
                        : 'hover:bg-muted/50'
                    }`}
                    style={isSelected ? { backgroundColor: metric.color } : undefined}
                  >
                    {metric.label}
                  </Button>
                );
              })}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* 柱状图 */}
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 10, left: 0, bottom: 5 }}
              barGap={4}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e9e9e7" vertical={false} />
              <XAxis 
                dataKey="label" 
                tick={{ fontSize: 11, fill: '#787774' }}
                axisLine={{ stroke: '#e9e9e7' }}
                tickLine={false}
              />
              <YAxis 
                tick={{ fontSize: 11, fill: '#787774' }}
                axisLine={{ stroke: '#e9e9e7' }}
                tickLine={false}
                tickFormatter={formatYAxis}
              />
              <Tooltip 
                content={
                  <CustomTooltip 
                    selectedMetrics={selectedMetrics} 
                    metricInfos={metrics}
                  />
                } 
              />
              <Legend 
                wrapperStyle={{ fontSize: '12px' }}
                iconType="circle"
              />
              {selectedMetricInfos.map((metric) => (
                <Bar 
                  key={metric.value}
                  dataKey={metric.value}
                  name={metric.label}
                  fill={metric.color}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={40}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
        
        {/* 最新周期数据展示 */}
        {latestPeriodData && (
          <div className="mt-4 pt-4 border-t border-border/50">
            <div className="text-xs text-muted-foreground mb-2">最新周期数据</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {metrics.map((metric) => {
                const data = latestPeriodData[metric.value];
                const isSelected = selectedMetrics.includes(metric.value);
                return (
                  <div 
                    key={metric.value}
                    className={`rounded-lg p-3 transition-all ${
                      isSelected 
                        ? 'bg-gradient-to-br from-slate-50 to-slate-100' 
                        : 'bg-muted/30'
                    }`}
                  >
                    <div className="text-xs text-muted-foreground mb-1">{metric.label}</div>
                    <div className="flex items-center gap-2">
                      <span 
                        className="text-lg font-semibold tabular-nums"
                        style={{ color: isSelected ? metric.color : '#787774' }}
                      >
                        {metric.format(data.value)}
                      </span>
                      {data.change !== undefined && (
                        <span className={`text-xs flex items-center ${data.change >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                          {data.change >= 0 ? (
                            <TrendingUp className="w-3 h-3 mr-0.5" />
                          ) : (
                            <TrendingDown className="w-3 h-3 mr-0.5" />
                          )}
                          {Math.abs(data.change).toFixed(1)}%
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
