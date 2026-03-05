'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { DailyData } from '@/lib/types';
import { format, parseISO } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { PeriodComparisonChart } from './PeriodComparisonChart';

interface TrendChartProps {
  data: DailyData[];
  title?: string;
  description?: string;
  channelId?: string;
}

type MetricType = 'roas' | 'sales' | 'spend' | 'visitors' | 'purchases';

interface MetricInfo {
  value: MetricType;
  label: string;
  color: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number; dataKey: string }>;
  label?: string;
  metricInfo: MetricInfo;
  metricType: MetricType;
}

// CustomTooltip component - defined outside to avoid recreation
function CustomTooltip({ active, payload, label, metricInfo, metricType }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-border rounded-lg shadow-lg p-3">
        <p className="text-xs text-muted-foreground mb-1">{label}</p>
        <p className="text-sm font-semibold tabular-nums" style={{ color: metricInfo.color }}>
          {metricInfo.label}: {metricType === 'roas' 
            ? payload[0].value.toFixed(2) 
            : payload[0].value.toLocaleString()}
        </p>
      </div>
    );
  }
  return null;
}

const metrics: MetricInfo[] = [
  { value: 'roas', label: 'ROAS', color: '#52c41a' },
  { value: 'sales', label: 'Sales', color: '#1890ff' },
  { value: 'spend', label: 'Spend', color: '#faad14' },
  { value: 'visitors', label: 'Visitors', color: '#722ed1' },
  { value: 'purchases', label: 'Orders', color: '#eb5757' },
];

export function TrendChart({ 
  data, 
  title,
  description = '整体数据趋势（支持日期区间，默认全量）',
  channelId
}: TrendChartProps) {
  const [selectedMetric, setSelectedMetric] = useState<MetricType>('roas');

  const isFbCpas = channelId === 'fb-cpas';
  
  const chartTitle = title || (isFbCpas ? 'AlwaysOn CPAS总览' : 'KOL系统总览');

  const selectedMetricInfo = metrics.find(m => m.value === selectedMetric)!;

  const chartData = data.map(item => ({
    ...item,
    date: format(parseISO(item.date), 'MM/dd', { locale: zhCN }),
    fullDate: format(parseISO(item.date), 'yyyy/MM/dd', { locale: zhCN }),
  }));

  const formatYAxis = (value: number) => {
    if (selectedMetric === 'sales' || selectedMetric === 'spend' || selectedMetric === 'visitors') {
      if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
    }
    return value.toString();
  };

  return (
    <div className="space-y-4">
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="text-lg">{chartTitle}</CardTitle>
              <CardDescription>{description}</CardDescription>
            </div>
            <Select
              value={selectedMetric}
              onValueChange={(value) => setSelectedMetric(value as MetricType)}
            >
              <SelectTrigger className="w-[120px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {metrics.map((metric) => (
                  <SelectItem key={metric.value} value={metric.value}>
                    {metric.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e9e9e7" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 10, fill: '#787774' }}
                  axisLine={{ stroke: '#e9e9e7' }}
                  tickLine={false}
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <YAxis 
                  tick={{ fontSize: 12, fill: '#787774' }}
                  axisLine={{ stroke: '#e9e9e7' }}
                  tickLine={false}
                  tickFormatter={formatYAxis}
                />
                <Tooltip content={<CustomTooltip metricInfo={selectedMetricInfo} metricType={selectedMetric} />} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey={selectedMetric}
                  name={selectedMetricInfo.label}
                  stroke={selectedMetricInfo.color}
                  strokeWidth={2}
                  dot={{ fill: selectedMetricInfo.color, strokeWidth: 0, r: 3 }}
                  activeDot={{ r: 5, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
      
      <PeriodComparisonChart 
        data={data}
        title="周期对比"
        description="按周期对比关键指标"
      />
    </div>
  );
}
