import { NextRequest, NextResponse } from 'next/server';
import { push, ref } from 'firebase/database';
import { mibroRtdb } from '@/lib/firebase';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, applicant } = body;

    if (!email || !password || !applicant) {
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

    const application = {
      email,
      password,
      applicant,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    const applicationsRef = ref(mibroRtdb, 'account_applications');
    const newApplicationRef = await push(applicationsRef, application);

    return NextResponse.json({ success: true, applicationId: newApplicationRef.key });
  } catch (error) {
    console.error('Submit application error:', error);
    return NextResponse.json(
      { success: false, error: '提交申请失败' },
      { status: 500 }
    );
  }
}
