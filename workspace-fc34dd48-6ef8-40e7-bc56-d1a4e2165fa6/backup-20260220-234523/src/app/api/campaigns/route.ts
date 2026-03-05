import { NextResponse } from 'next/server';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export async function GET(request: Request) {
  try {
    if (!db) {
      return NextResponse.json({
        success: false,
        error: 'Firebase 配置缺失',
        data: [],
      }, { status: 500 });
    }

    const { searchParams } = new URL(request.url);
    const brand = searchParams.get('brand') || 'mibro';
    const channel = searchParams.get('channel') || 'youtube-kol';

    const campaignsRef = collection(db, 'campaigns');
    
    const snapshot = await getDocs(campaignsRef);
    
    const campaigns: unknown[] = [];
    
    snapshot.forEach((doc) => {
      const data = doc.data();
      campaigns.push({
        id: doc.id,
        ...data,
      });
    });

    if (campaigns.length === 0) {
      return NextResponse.json({
        success: true,
        data: [],
        message: 'No campaigns found in database',
        brand,
        channel,
      });
    }

    return NextResponse.json({
      success: true,
      data: campaigns,
      brand,
      channel,
      count: campaigns.length,
    });
    
  } catch (error) {
    console.error('Error fetching Firebase data:', error);
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      data: [],
    }, { status: 500 });
  }
}
