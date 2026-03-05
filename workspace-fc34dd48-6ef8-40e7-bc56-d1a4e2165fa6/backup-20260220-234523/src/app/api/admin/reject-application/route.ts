import { NextRequest, NextResponse } from 'next/server';
import { get, ref, child, update } from 'firebase/database';
import { mibroRtdb } from '@/lib/firebase';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { applicationId, reviewerEmail, comment } = body;

    if (!applicationId || !reviewerEmail || !comment) {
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

    const dbRef = ref(mibroRtdb);
    
    const applicationSnapshot = await get(child(dbRef, `account_applications/${applicationId}`));
    if (!applicationSnapshot.exists()) {
      return NextResponse.json(
        { success: false, error: '申请不存在' },
        { status: 404 }
      );
    }

    const applicationRef = ref(mibroRtdb, `account_applications/${applicationId}`);
    await update(applicationRef, {
      status: 'rejected',
      reviewedAt: new Date().toISOString(),
      reviewedBy: reviewerEmail,
      comment,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Reject application error:', error);
    return NextResponse.json(
      { success: false, error: '拒绝申请失败' },
      { status: 500 }
    );
  }
}
