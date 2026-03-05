import { NextRequest, NextResponse } from 'next/server';
import { get, ref, update, set } from 'firebase/database';
import { mibroRtdb } from '@/lib/firebase';

function encodeEmail(email: string): string {
  return email.replace(/[.@]/g, '_');
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { applicationId, approvedBrands, reviewerEmail, comment } = body;

    if (!applicationId || !approvedBrands || !reviewerEmail) {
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

    const applicationRef = ref(mibroRtdb, `account_applications/${applicationId}`);
    const snapshot = await get(applicationRef);

    if (!snapshot.exists()) {
      return NextResponse.json(
        { success: false, error: '申请不存在' },
        { status: 400 }
      );
    }

    const application = snapshot.val() as { email: string; password: string; applicant: string };
    const encodedEmail = encodeEmail(application.email);

    const permissions = {
      email: application.email,
      accessibleBrands: approvedBrands,
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    await set(ref(mibroRtdb, `user_permissions/${encodedEmail}`), permissions);

    await update(applicationRef, {
      status: 'approved',
      reviewedAt: new Date().toISOString(),
      reviewedBy: reviewerEmail,
      comment: comment || '',
      approvedBrands,
    });

    return NextResponse.json({ 
      success: true,
      message: '批准成功，请在 Firebase Console 中创建用户账号',
      email: application.email
    });
  } catch (error) {
    console.error('Approve application error:', error);
    return NextResponse.json(
      { success: false, error: '批准申请失败' },
      { status: 500 }
    );
  }
}
