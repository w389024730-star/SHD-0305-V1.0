import { NextRequest, NextResponse } from 'next/server';
import { update, ref } from 'firebase/database';
import { mibroRtdb } from '@/lib/firebase';

function encodeEmail(email: string): string {
  return email.replace(/[.@]/g, '_');
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, permissions } = body;

    if (!email || !permissions) {
      return NextResponse.json(
        { success: false, error: '缺少必要参数' },
        { status: 400 }
      );
    }

    if (!mibroRtdb) {
      return NextResponse.json(
        { success: false, error: 'Firebase 未初始化' },
        { status: 500 }
      );
    }

    const userRef = ref(mibroRtdb, `user_permissions/${encodeEmail(email)}`);
    await update(userRef, permissions);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Update permissions error:', error);
    return NextResponse.json(
      { success: false, error: '更新权限失败' },
      { status: 500 }
    );
  }
}
