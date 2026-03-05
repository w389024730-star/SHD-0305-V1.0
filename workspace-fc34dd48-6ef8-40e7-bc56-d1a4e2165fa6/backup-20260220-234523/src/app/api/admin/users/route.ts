import { NextRequest, NextResponse } from 'next/server';
import { get, ref } from 'firebase/database';
import { mibroRtdb } from '@/lib/firebase';

function encodeEmail(email: string): string {
  return email.replace(/[.@]/g, '_');
}

function decodeEmail(encoded: string): string {
  return encoded.replace(/_/g, '.').replace(/\./, '@');
}

export async function GET(request: NextRequest) {
  try {
    if (!mibroRtdb) {
      return NextResponse.json(
        { success: false, error: 'Firebase 未初始化' },
        { status: 500 }
      );
    }

    const permissionsRef = ref(mibroRtdb, 'user_permissions');
    const permissionsSnapshot = await get(permissionsRef);

    const applicationsRef = ref(mibroRtdb, 'account_applications');
    const applicationsSnapshot = await get(applicationsRef);

    const passwordMap: Record<string, string> = {};
    if (applicationsSnapshot.exists()) {
      applicationsSnapshot.forEach((childSnapshot) => {
        const appData = childSnapshot.val();
        if (appData.email && appData.password) {
          passwordMap[appData.email] = appData.password;
        }
      });
    }

    if (!permissionsSnapshot.exists()) {
      return NextResponse.json({ success: true, users: [] });
    }

    const users: any[] = [];
    permissionsSnapshot.forEach((childSnapshot) => {
      const userData = childSnapshot.val();
      const email = userData.email || decodeEmail(childSnapshot.key || '');
      users.push({
        email,
        password: passwordMap[email] || '',
        ...userData
      });
    });

    return NextResponse.json({ success: true, users });
  } catch (error) {
    console.error('Get users error:', error);
    return NextResponse.json(
      { success: false, error: '获取用户列表失败' },
      { status: 500 }
    );
  }
}
