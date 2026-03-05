import { NextResponse } from 'next/server';

interface FirebaseConfig {
  projectId: string;
  databaseUrl: string;
  dataPath: string;
}

const FIREBASE_CONFIGS: Record<string, Record<string, FirebaseConfig>> = {
  mibro: {
    'youtube-kol': {
      projectId: 'shd-shopee-mirbo',
      databaseUrl: 'https://shd-shopee-mirbo-default-rtdb.firebaseio.com',
      dataPath: 'shopee_data_v1',
    },
    'google-cpas': {
      projectId: 'shd-shopee-mirbo',
      databaseUrl: 'https://shd-shopee-mirbo-default-rtdb.firebaseio.com',
      dataPath: 'shopee_data_v1',
    },
    'fb-cpas': {
      projectId: 'shd-shopee-mirbo',
      databaseUrl: 'https://shd-shopee-mirbo-default-rtdb.firebaseio.com',
      dataPath: 'shopee_data_v1',
    },
  },
  '70mai': {
    'youtube-kol': {
      projectId: 'shd-70mai-kol',
      databaseUrl: 'https://shd-70mai-kol-default-rtdb.firebaseio.com',
      dataPath: 'kol_data_v1',
    },
    'google-cpas': {
      projectId: 'maicpas-3bd30',
      databaseUrl: 'https://maicpas-3bd30-default-rtdb.firebaseio.com',
      dataPath: 'shopee_data_v1',
    },
    'fb-cpas': {
      projectId: 'maicpas',
      databaseUrl: 'https://maicpas-default-rtdb.firebaseio.com',
      dataPath: 'ads_data_v1',
    },
  },
};

const VERSION = 'API-V7';

function getFirebaseConfig(brand: string, channel: string): FirebaseConfig {
  const brandConfigs = FIREBASE_CONFIGS[brand];
  if (brandConfigs && brandConfigs[channel]) {
    return brandConfigs[channel];
  }
  return FIREBASE_CONFIGS.mibro['youtube-kol'];
}

async function fetchFromRealtimeDB(databaseUrl: string, path: string, authToken: string) {
  const url = `${databaseUrl}/${path}.json?auth=${authToken}`;
  
  console.log(`[${VERSION}] Fetching: ${databaseUrl}/${path}.json`);
  console.log(`[${VERSION}] Token length: ${authToken?.length || 0}`);
  
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    console.log(`[${VERSION}] Response status: ${response.status}`);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.log(`[${VERSION}] Error:`, response.status, errorText);
      return { error: true, status: response.status, message: errorText };
    }
    
    const data = await response.json();
    console.log(`[${VERSION}] Data type: ${typeof data}, null: ${data === null}`);
    if (typeof data === 'object' && data !== null) {
      console.log(`[${VERSION}] Keys count: ${Object.keys(data).length}`);
    }
    return { error: false, data };
  } catch (error) {
    console.log(`[${VERSION}] Fetch error:`, error);
    return { error: true, message: String(error) };
  }
}

function parseDataItem(item: Record<string, unknown>) {
  const visitors = item.v !== undefined ? Number(item.v) : 
                   item.clk !== undefined ? Number(item.clk) : 0;
  const purchases = item.o !== undefined ? Number(item.o) : 
                     item.ord !== undefined ? Number(item.ord) : 0;
  
  return {
    campaign: String(item.c || item.n || ''),
    date: String(item.d || ''),
    purchases: Math.round(purchases || 0),
    sales: Math.round(Number(item.s || item.gmv) || 0),
    sku: String(item.sku || item.prod || ''),
    spend: Math.round(Number(item.sp) || 0),
    visitors: Math.round(visitors || 0),
  };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const brand = searchParams.get('brand') || 'mibro';
    const channel = searchParams.get('channel') || 'youtube-kol';

    const authHeader = request.headers.get('Authorization');
    const authToken = authHeader?.replace('Bearer ', '');
    
    if (!authToken) {
      console.log(`[${VERSION}] No auth token provided`);
      return NextResponse.json({
        success: false,
        needsAuth: true,
        error: '未提供认证Token',
      }, { status: 401 });
    }

    console.log(`[${VERSION}] Request for brand: ${brand}, channel: ${channel}`);
    console.log(`[${VERSION}] Token preview: ${authToken.substring(0, 30)}...`);

    const firebaseConfig = getFirebaseConfig(brand, channel);
    console.log(`[${VERSION}] Using Firebase project: ${firebaseConfig.projectId}, dataPath: ${firebaseConfig.dataPath}`);

    const result = await fetchFromRealtimeDB(firebaseConfig.databaseUrl, firebaseConfig.dataPath, authToken);
    
    if (result.error) {
      console.log(`[${VERSION}] Firebase DB Error Details:`, {
        status: result.status,
        message: result.message,
        databaseUrl: firebaseConfig.databaseUrl,
        dataPath: firebaseConfig.dataPath,
        brand,
        channel,
        projectId: firebaseConfig.projectId,
        hasToken: !!authToken,
        tokenLength: authToken?.length || 0,
        tokenStart: authToken?.substring(0, 20)
      });
      
      if (result.status === 401 || result.status === 403) {
        return NextResponse.json({
          success: false,
          needsAuth: true,
          error: '认证失败或权限不足',
          debug: {
            brand,
            channel,
            projectId: firebaseConfig.projectId,
            databaseUrl: firebaseConfig.databaseUrl,
            dataPath: firebaseConfig.dataPath,
          }
        }, { status: 401 });
      }
      
      return NextResponse.json({
        success: false,
        error: result.message || '获取数据失败',
        debug: {
          brand,
          channel,
          projectId: firebaseConfig.projectId,
        }
      }, { status: 500 });
    }

    const rawData = result.data;
    
    console.log(`[${VERSION}] Raw data type: ${typeof rawData}, isArray: ${Array.isArray(rawData)}, isNull: ${rawData === null}`);
    
    if (!rawData) {
      console.log(`[${VERSION}] No data found`);
      return NextResponse.json({
        success: true,
        source: 'empty',
        message: `${firebaseConfig.dataPath} 节点下没有数据`,
        brand,
        channel,
      });
    }

    if (typeof rawData === 'object' && rawData !== null) {
      const keys = Object.keys(rawData);
      console.log(`[${VERSION}] Raw data has ${keys.length} top-level keys`);
      if (keys.length > 0) {
        const firstKey = keys[0];
        const firstItem = rawData[firstKey as keyof typeof rawData];
        console.log(`[${VERSION}] First key: "${firstKey}", value type: ${typeof firstItem}`);
        if (typeof firstItem === 'object' && firstItem !== null) {
          const itemKeys = Object.keys(firstItem);
          console.log(`[${VERSION}] First item keys: ${itemKeys.join(', ')}`);
          console.log(`[${VERSION}] First item sample: ${JSON.stringify(firstItem).substring(0, 150)}`);
        }
      }
    }

    const parsedData: ReturnType<typeof parseDataItem>[] = [];
    
    if (Array.isArray(rawData)) {
      console.log(`[${VERSION}] Parsing as array with ${rawData.length} items`);
      for (let i = 0; i < rawData.length; i++) {
        const item = rawData[i];
        if (typeof item === 'object' && item !== null) {
          parsedData.push(parseDataItem(item as Record<string, unknown>));
        }
      }
    } else if (typeof rawData === 'object' && rawData !== null) {
      console.log(`[${VERSION}] Parsing as object with ${Object.keys(rawData).length} keys`);
      const keys = Object.keys(rawData);
      for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        const item = rawData[key];
        if (typeof item === 'object' && item !== null) {
          parsedData.push(parseDataItem(item as Record<string, unknown>));
        }
      }
    }

    console.log(`[${VERSION}] Parsed ${parsedData.length} records`);

    if (parsedData.length === 0) {
      return NextResponse.json({
        success: true,
        source: 'empty',
        message: '解析后没有有效数据',
        brand,
        channel,
        debug: {
          rawDataType: typeof rawData,
          rawDataKeys: typeof rawData === 'object' && rawData !== null ? Object.keys(rawData).length : 0,
        }
      });
    }

    const dailyMap = new Map<string, {
      date: string;
      visitors: number;
      spend: number;
      purchases: number;
      sales: number;
    }>();

    const campaignMap = new Map<string, {
      name: string;
      visitors: number;
      spend: number;
      purchases: number;
      sales: number;
      dailyData: { date: string; visitors: number; spend: number; purchases: number; sales: number; roas: number }[];
    }>();

    const skuMap = new Map<string, {
      name: string;
      sales: number;
      orders: number;
      spend: number;
      visitors: number;
      campaigns: Set<string>;
    }>();

    for (const item of parsedData) {
      if (!item.date) continue;

      const existingDaily = dailyMap.get(item.date) || {
        date: item.date,
        visitors: 0,
        spend: 0,
        purchases: 0,
        sales: 0,
      };
      existingDaily.visitors += item.visitors;
      existingDaily.spend += item.spend;
      existingDaily.purchases += item.purchases;
      existingDaily.sales += item.sales;
      dailyMap.set(item.date, existingDaily);

      if (item.campaign) {
        const existingCampaign = campaignMap.get(item.campaign) || {
          name: item.campaign,
          visitors: 0,
          spend: 0,
          purchases: 0,
          sales: 0,
          dailyData: [],
        };
        existingCampaign.visitors += item.visitors;
        existingCampaign.spend += item.spend;
        existingCampaign.purchases += item.purchases;
        existingCampaign.sales += item.sales;
        
        existingCampaign.dailyData.push({
          date: item.date,
          visitors: item.visitors,
          spend: item.spend,
          purchases: item.purchases,
          sales: item.sales,
          roas: item.spend > 0 ? parseFloat((item.sales / item.spend).toFixed(2)) : 0,
        });
        
        campaignMap.set(item.campaign, existingCampaign);
      }

      if (item.sku) {
        const existingSku = skuMap.get(item.sku) || {
          name: item.sku,
          sales: 0,
          orders: 0,
          spend: 0,
          visitors: 0,
          campaigns: new Set<string>(),
        };
        existingSku.sales += item.sales;
        existingSku.orders += item.purchases;
        existingSku.spend += item.spend;
        existingSku.visitors += item.visitors;
        if (item.campaign) {
          existingSku.campaigns.add(item.campaign);
        }
        skuMap.set(item.sku, existingSku);
      }
    }

    const dailyData = Array.from(dailyMap.values())
      .map(dd => ({
        ...dd,
        roas: dd.spend > 0 ? parseFloat((dd.sales / dd.spend).toFixed(2)) : 0,
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const campaigns = Array.from(campaignMap.values())
      .map(c => ({
        id: c.name,
        name: c.name,
        brand,
        channel,
        visitors: Math.round(c.visitors),
        spend: Math.round(c.spend),
        purchases: Math.round(c.purchases),
        sales: Math.round(c.sales),
        roas: c.spend > 0 ? parseFloat((c.sales / c.spend).toFixed(2)) : 0,
        status: 'active' as const,
        dateRange: {
          start: c.dailyData.length > 0 ? c.dailyData[0].date : '',
          end: c.dailyData.length > 0 ? c.dailyData[c.dailyData.length - 1].date : '',
        },
        dailyData: c.dailyData
          .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
          .map(d => ({ ...d, visitors: Math.round(d.visitors), spend: Math.round(d.spend), purchases: Math.round(d.purchases), sales: Math.round(d.sales) })),
      }))
      .sort((a, b) => b.sales - a.sales);

    const skus = Array.from(skuMap.entries())
      .map(([name, data]) => ({
        id: name,
        name,
        campaignId: '',
        campaignName: Array.from(data.campaigns).slice(0, 2).join(', ') + (data.campaigns.size > 2 ? '...' : ''),
        sales: Math.round(data.sales),
        orders: Math.round(data.orders),
        avgPrice: data.orders > 0 ? Math.round(data.sales / data.orders) : 0,
        conversion: data.visitors > 0 ? parseFloat(((data.orders / data.visitors) * 100).toFixed(2)) : 0,
      }))
      .sort((a, b) => b.sales - a.sales);

    const totalSales = Math.round(dailyData.reduce((sum, d) => sum + d.sales, 0));
    const totalSpend = Math.round(dailyData.reduce((sum, d) => sum + d.spend, 0));
    const totalOrders = Math.round(dailyData.reduce((sum, d) => sum + d.purchases, 0));
    const totalVisitors = Math.round(dailyData.reduce((sum, d) => sum + d.visitors, 0));

    const metrics = {
      totalSales,
      totalSpend,
      overallRoas: totalSpend > 0 ? parseFloat((totalSales / totalSpend).toFixed(2)) : 0,
      totalOrders,
      totalVisitors,
      avgCpa: totalOrders > 0 ? Math.round(totalSpend / totalOrders) : 0,
      dateRange: {
        start: dailyData.length > 0 ? dailyData[0].date : '',
        end: dailyData.length > 0 ? dailyData[dailyData.length - 1].date : '',
      },
    };

    console.log(`[${VERSION}] Returning ${dailyData.length} days, ${campaigns.length} campaigns, ${skus.length} SKUs`);
    console.log(`[${VERSION}] Date range: ${metrics.dateRange.start} to ${metrics.dateRange.end}`);

    return NextResponse.json({
      success: true,
      source: 'firebase-realtime-db',
      version: VERSION,
      firebaseProject: firebaseConfig.projectId,
      data: {
        dailyData,
        campaigns,
        skus,
        metrics,
      },
      rawData: parsedData,
      stats: {
        totalRecords: parsedData.length,
        totalDays: dailyData.length,
        totalCampaigns: campaigns.length,
        totalSkus: skus.length,
        dateRange: metrics.dateRange,
      },
      brand,
      channel,
    });
    
  } catch (error) {
    console.error(`[${VERSION}] Error:`, error);
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      version: VERSION,
    }, { status: 500 });
  }
}
