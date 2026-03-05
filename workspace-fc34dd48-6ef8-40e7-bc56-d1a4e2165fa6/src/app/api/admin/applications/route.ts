import { NextRequest, NextResponse } from 'next/server';
import { get, ref, child } from 'firebase/database';
import { mibroRtdb } from '@/lib/firebase';

export async function GET(request: NextRequest) {
  try {
    if (!mibroRtdb) {
      return NextResponse.json(
        { success: false, error: 'Firebase 未初始化' },
        { status: 500 }
      );
    }

    const dbRef = ref(mibroRtdb);
    const snapshot = await get(child(dbRef, 'account_applications'));

    if (!snapshot.exists()) {
      return NextResponse.json({ success: true, applications: [] });
    }

    const applications: any[] = [];
    snapshot.forEach((childSnapshot) => {
      applications.push({
        id: childSnapshot.key,
        ...childSnapshot.val()
      });
    });

    return NextResponse.json({ success: true, applications });
  } catch (error) {
    console.error('Get applications error:', error);
    return NextResponse.json(
      { success: false, error: '获取申请列表失败' },
      { status: 500 }
    );
  }
}
