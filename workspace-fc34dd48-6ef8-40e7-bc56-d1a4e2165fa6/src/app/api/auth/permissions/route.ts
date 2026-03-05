import { NextRequest, NextResponse } from 'next/server';
import { get, ref, child } from 'firebase/database';
import { mibroRtdb } from '@/lib/firebase';

function encodeEmail(email: string): string {
  return email.replace(/[.@]/g, '_');
}

export async function GET(request: NextRequest) {
  try {
    const email = request.headers.get('x-user-email');
    
    console.log('Permissions API called for email:', email);
    
    if (!email) {
      return NextResponse.json(
        { success: false, error: '未授权' },
        { status: 401 }
      );
    }

    if (!mibroRtdb) {
      console.log('Firebase not initialized');
      return NextResponse.json({
        success: true,
        permissions: null,
        isAdmin: false,
      });
    }

    const dbRef = ref(mibroRtdb);
    const encodedEmail = encodeEmail(email);
    console.log('Encoded email:', encodedEmail);
    
    const [userPermissionsSnapshot, adminSnapshot] = await Promise.all([
      get(child(dbRef, `user_permissions/${encodedEmail}`)),
      get(child(dbRef, `admins/${encodedEmail}`))
    ]);

    console.log('User permissions exists:', userPermissionsSnapshot.exists());
    console.log('Admin exists:', adminSnapshot.exists());

    const permissions = userPermissionsSnapshot.exists() ? userPermissionsSnapshot.val() : null;
    const isAdmin = adminSnapshot.exists();

    console.log('Returning permissions:', permissions);

    return NextResponse.json({
      success: true,
      permissions,
      isAdmin,
    });
  } catch (error) {
    console.error('Get permissions error:', error);
    return NextResponse.json(
      { success: false, error: '获取权限失败' },
      { status: 500 }
    );
  }
}
