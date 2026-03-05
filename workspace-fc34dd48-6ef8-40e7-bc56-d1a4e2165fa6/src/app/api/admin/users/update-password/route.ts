import { NextRequest, NextResponse } from 'next/server';
import { get, ref, update } from 'firebase/database';
import { mibroRtdb } from '@/lib/firebase';

function encodeEmail(email: string): string {
  return email.replace(/[.@]/g, '_');
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, newPassword } = body;

    if (!email || !newPassword) {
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

    const applicationsRef = ref(mibroRtdb, 'account_applications');
    const snapshot = await get(applicationsRef);

    if (snapshot.exists()) {
      let applicationId: string | null = null;
      
      snapshot.forEach((childSnapshot) => {
        const appData = childSnapshot.val();
        if (appData.email === email) {
          applicationId = childSnapshot.key;
        }
      });

      if (applicationId) {
        await update(ref(mibroRtdb, `account_applications/${applicationId}`), {
          password: newPassword,
        });
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: '密码已更新，请在 Firebase Console 中同步更新用户密码',
      firebaseConsoleUrl: 'https://console.firebase.google.com/project/shd-shopee-mirbo/authentication/users'
    });
  } catch (error) {
    console.error('Update password error:', error);
    return NextResponse.json(
      { success: false, error: '更新密码失败' },
      { status: 500 }
    );
  }
}
