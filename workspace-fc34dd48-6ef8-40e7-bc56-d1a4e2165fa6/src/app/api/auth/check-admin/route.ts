import { NextRequest, NextResponse } from 'next/server';
import { get, ref } from 'firebase/database';
import { mibroRtdb } from '@/lib/firebase';

function encodeEmail(email: string): string {
  return email.replace(/[.@]/g, '_');
}

export async function GET(request: NextRequest) {
  try {
    const email = request.headers.get('x-user-email');
    
    if (!email) {
      return NextResponse.json(
        { success: false, error: '未授权' },
        { status: 401 }
      );
    }

    if (!mibroRtdb) {
      return NextResponse.json({
        success: true,
        isAdmin: false,
      });
    }

    const adminRef = ref(mibroRtdb, `admins/${encodeEmail(email)}`);
    const snapshot = await get(adminRef);
    const adminStatus = snapshot.exists();

    return NextResponse.json({
      success: true,
      isAdmin: adminStatus,
    });
  } catch (error) {
    console.error('Check admin status error:', error);
    return NextResponse.json(
      { success: false, error: '检查管理员状态失败' },
      { status: 500 }
    );
  }
}
