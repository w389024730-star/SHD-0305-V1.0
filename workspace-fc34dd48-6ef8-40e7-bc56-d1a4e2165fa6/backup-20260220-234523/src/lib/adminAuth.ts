import { initializeApp, cert, getApps, App } from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getDatabase, Database } from 'firebase-admin/database';

let adminApp: App | null = null;
let adminAuth: Auth | null = null;
let adminDb: Database | null = null;

function initializeAdminApp() {
  if (adminApp) {
    return { app: adminApp, auth: adminAuth, db: adminDb };
  }

  try {
    const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
    let privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY;

    if (!projectId || !clientEmail || !privateKey) {
      console.error('Firebase Admin environment variables not configured');
      return { app: null, auth: null, db: null };
    }

    if (privateKey.includes('\\n')) {
      privateKey = privateKey.replace(/\\n/g, '\n');
    }

    const existingApps = getApps();
    adminApp = existingApps.find(app => app.name === 'admin') || initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
      databaseURL: `https://${projectId}-default-rtdb.firebaseio.com`,
    }, 'admin');

    adminAuth = getAuth(adminApp);
    adminDb = getDatabase(adminApp);

    console.log('Firebase Admin initialized successfully');
    return { app: adminApp, auth: adminAuth, db: adminDb };
  } catch (error) {
    console.error('Error initializing Firebase Admin:', error);
    return { app: null, auth: null, db: null };
  }
}

export function getAdminAuth(): Auth | null {
  const { auth } = initializeAdminApp();
  return auth;
}

export function getAdminDb(): Database | null {
  const { db } = initializeAdminApp();
  return db;
}

function encodeEmail(email: string): string {
  return email.replace(/[.@]/g, '_');
}

export async function createUserInFirebase(email: string, password: string): Promise<{ success: boolean; uid?: string; error?: string }> {
  const auth = getAdminAuth();
  
  if (!auth) {
    return { success: false, error: 'Firebase Admin 未初始化' };
  }

  try {
    const userRecord = await auth.createUser({
      email,
      password,
    });
    
    console.log('Successfully created new user:', userRecord.uid);
    return { success: true, uid: userRecord.uid };
  } catch (error: any) {
    console.error('Error creating user:', error);
    
    if (error.code === 'auth/email-already-exists') {
      return { success: false, error: '邮箱已存在' };
    }
    
    return { success: false, error: error.message || '创建用户失败' };
  }
}

export async function approveApplicationWithUserCreation(
  applicationId: string,
  approvedBrands: string[],
  reviewerEmail: string,
  comment?: string
): Promise<{ success: boolean; error?: string }> {
  const { auth, db } = initializeAdminApp();
  
  if (!auth || !db) {
    return { success: false, error: 'Firebase Admin 未初始化' };
  }

  try {
    const applicationSnapshot = await db.ref(`account_applications/${applicationId}`).get();
    
    if (!applicationSnapshot.exists()) {
      return { success: false, error: '申请不存在' };
    }
    
    const application = applicationSnapshot.val() as { email: string; password: string; applicant: string };
    
    try {
      await auth.createUser({
        email: application.email,
        password: application.password,
      });
      console.log('User created successfully:', application.email);
    } catch (error: any) {
      if (error.code !== 'auth/email-already-exists') {
        throw error;
      }
      console.log('User already exists:', application.email);
    }

    const permissions = {
      email: application.email,
      accessibleBrands: approvedBrands,
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    await db.ref(`user_permissions/${encodeEmail(application.email)}`).set(permissions);
    
    await db.ref(`account_applications/${applicationId}`).update({
      status: 'approved',
      reviewedAt: new Date().toISOString(),
      reviewedBy: reviewerEmail,
      comment: comment || '',
      approvedBrands,
    });

    return { success: true };
  } catch (error: any) {
    console.error('Error approving application:', error);
    return { success: false, error: error.message || '批准申请失败' };
  }
}
