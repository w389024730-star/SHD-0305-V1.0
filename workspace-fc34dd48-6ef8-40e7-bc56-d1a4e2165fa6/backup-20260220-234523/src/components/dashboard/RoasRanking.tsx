'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { RoasRanking as RoasRankingType, SKU } from '@/lib/types';
import { 
  TrendingUp, 
  TrendingDown, 
  Minus,
  ArrowUpRight,
  ArrowDownRight,
  Lightbulb,
  Package
} from 'lucide-react';

interface RoasRankingProps {
  rankings: RoasRankingType[];
  channelId?: string;
  skuData?: SKU[];
}

function formatCampaignName(name: string): string {
  const patterns = [
    /^(mibro|kol|gs|explorer|a800|se|pro|dash|cam)/i,
    /(mibro|kol|gs|explorer|a800|se|pro|dash|cam)$/i,
  ];
  
  let formatted = name;
  
  formatted = formatted.replace(/([a-z])([A-Z])/g, '$1-$2');
  
  formatted = formatted.replace(/(\d+)([a-zA-Z])/g, '$1-$2');
  formatted = formatted.replace(/([a-zA-Z])(\d+)/g, '$1-$2');
  
  const knownWords = ['mibro', 'kol', 'gs', 'explorer', 'a800', 'se', 'pro', 'dash', 'cam', 'tv', 'mun', 'google', 'facebook', 'fb', 'youtube', 'yt'];
  const regex = new RegExp(`(${knownWords.join('|')})`, 'gi');
  formatted = formatted.replace(regex, '-$1-');
  formatted = formatted.replace(/-+/g, '-').replace(/^-|-$/g, '');
  
  return formatted;
}

export function RoasRankingCard({ rankings, channelId, skuData }: RoasRankingProps) {
  const isFbCpas = channelId === 'fb-cpas';

  const skuRoasRanking = React.useMemo(() => {
    if (!isFbCpas || !skuData) return [];
    
    return [...skuData]
      .map(sku => ({
        id: sku.id,
        name: sku.name,
        roas: sku.spend && sku.spend > 0 ? sku.sales / sku.spend : 0,
        sales: sku.sales,
        spend: sku.spend || 0,
      }))
      .sort((a, b) => b.roas - a.roas);
  }, [skuData, isFbCpas]);

  const topSkuPerformers = skuRoasRanking.slice(0, 3);
  const lowSkuPerformers = skuRoasRanking.filter(s => s.roas < 1).slice(0, 3);

  if (isFbCpas) {
    return (
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">AlwaysOn SKU ROAS 排行</CardTitle>
              <CardDescription>
                按 ROAS 排序
              </CardDescription>
            </div>
            <Button variant="outline" size="sm">
              <Lightbulb className="w-4 h-4 mr-2" />
              设置
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 rounded-full bg-green-500"></div>
              <h4 className="text-sm font-medium text-foreground">高 ROAS SKU（TOP3）</h4>
            </div>
            <div className="bg-green-50/50 border border-green-100 rounded-lg p-3 mb-3">
              <p className="text-xs text-green-700">
                💡 提示：这些 SKU 表现优秀，可考虑增加投放预算。
              </p>
            </div>
            <div className="space-y-2">
              {topSkuPerformers.map((item, index) => (
                <div 
                  key={item.id}
                  className="flex items-center justify-between p-3 bg-white border border-border rounded-lg hover:border-green-200 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs font-semibold">
                      {index + 1}
                    </div>
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <div className="font-medium text-sm">{item.name}</div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-muted-foreground">ROAS</span>
                          <span className="text-sm font-semibold text-green-600 tabular-nums">
                            {item.roas.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <Badge className="bg-green-50 text-green-600 border-green-200 hover:bg-green-50">
                    +预算
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-border"></div>

          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 rounded-full bg-red-500"></div>
              <h4 className="text-sm font-medium text-foreground">低 ROAS SKU（需关注）</h4>
            </div>
            <div className="bg-red-50/50 border border-red-100 rounded-lg p-3 mb-3">
              <p className="text-xs text-red-700">
                ⚠️ 警告：这些 SKU ROAS 较低，建议检查投放策略。
              </p>
            </div>
            <div className="space-y-2">
              {lowSkuPerformers.length > 0 ? (
                lowSkuPerformers.map((item, index) => (
                  <div 
                    key={item.id}
                    className="flex items-center justify-between p-3 bg-white border border-border rounded-lg hover:border-red-200 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-xs font-semibold">
                        {index + 1}
                      </div>
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <div className="font-medium text-sm">{item.name}</div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs text-muted-foreground">ROAS</span>
                            <span className="text-sm font-semibold text-red-500 tabular-nums">
                              {item.roas.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <Badge className="bg-red-50 text-red-600 border-red-200 hover:bg-red-50">
                      降预算
                    </Badge>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 text-muted-foreground text-sm">
                  所有 SKU 表现良好
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const topPerformers = rankings.slice(0, 3);
  const lowPerformers = rankings.filter(r => r.recommendation === 'decrease').slice(0, 3);

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">Campaign ROAS 排行</CardTitle>
            <CardDescription>
              近 7 天 · 环比上个周期
            </CardDescription>
          </div>
          <Button variant="outline" size="sm">
            <Lightbulb className="w-4 h-4 mr-2" />
            设置
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            <h4 className="text-sm font-medium text-foreground">建议加预算（TOP3 / 高 ROAS）</h4>
          </div>
          <div className="bg-green-50/50 border border-green-100 rounded-lg p-3 mb-3">
            <p className="text-xs text-green-700">
              💡 提示：可适当加预算。观察：优先关注 ROAS 持续上升的 Campaign。
            </p>
          </div>
          <div className="space-y-2">
            {topPerformers.map((item, index) => (
              <div 
                key={item.campaignId}
                className="flex items-center justify-between p-3 bg-white border border-border rounded-lg hover:border-green-200 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs font-semibold">
                    {index + 1}
                  </div>
                  <div>
                    <div className="font-medium text-sm break-all">{formatCampaignName(item.campaignName)}</div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-muted-foreground">ROAS</span>
                      <span className="text-sm font-semibold text-green-600 tabular-nums">
                        {item.currentRoas.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className={`flex items-center gap-1 text-sm tabular-nums ${
                    item.change > 0 ? 'text-green-600' : item.change < 0 ? 'text-red-500' : 'text-muted-foreground'
                  }`}>
                    {item.trend === 'up' ? (
                      <ArrowUpRight className="w-4 h-4" />
                    ) : item.trend === 'down' ? (
                      <ArrowDownRight className="w-4 h-4" />
                    ) : (
                      <Minus className="w-4 h-4" />
                    )}
                    {item.change > 0 ? '+' : ''}{item.change.toFixed(1)}%
                  </div>
                  <Badge className="bg-green-50 text-green-600 border-green-200 hover:bg-green-50">
                    +预算
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-border"></div>

        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-red-500"></div>
            <h4 className="text-sm font-medium text-foreground">建议降预算/关闭（低 ROAS）</h4>
          </div>
          <div className="bg-red-50/50 border border-red-100 rounded-lg p-3 mb-3">
            <p className="text-xs text-red-700">
              ⚠️ 警告：ROAS 持续下降，建议检查投放策略或暂停投放。
            </p>
          </div>
          <div className="space-y-2">
            {lowPerformers.length > 0 ? (
              lowPerformers.map((item, index) => (
                <div 
                  key={item.campaignId}
                  className="flex items-center justify-between p-3 bg-white border border-border rounded-lg hover:border-red-200 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-xs font-semibold">
                      {index + 1}
                    </div>
                    <div>
                      <div className="font-medium text-sm break-all">{formatCampaignName(item.campaignName)}</div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-muted-foreground">ROAS</span>
                        <span className="text-sm font-semibold text-red-500 tabular-nums">
                          {item.currentRoas.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 text-sm text-red-500 tabular-nums">
                      <ArrowDownRight className="w-4 h-4" />
                      {item.change.toFixed(1)}%
                    </div>
                    <Badge className="bg-red-50 text-red-600 border-red-200 hover:bg-red-50">
                      降预算
                    </Badge>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-4 text-muted-foreground text-sm">
                暂无需要调整的Campaign
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
