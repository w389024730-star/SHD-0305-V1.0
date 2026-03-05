import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getDatabase, Database } from 'firebase/database';

interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

const getMibroConfig = (): FirebaseConfig => ({
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || '',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '',
});

const get70maiKolConfig = (): FirebaseConfig => ({
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY_70MAI_KOL || '',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN_70MAI_KOL || '',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID_70MAI_KOL || '',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET_70MAI_KOL || '',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID_70MAI_KOL || '',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID_70MAI_KOL || '',
});

const get70maiGoogleCpasConfig = (): FirebaseConfig => ({
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY_70MAI_GOOGLE_CPAS || '',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN_70MAI_GOOGLE_CPAS || '',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID_70MAI_GOOGLE_CPAS || '',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET_70MAI_GOOGLE_CPAS || '',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID_70MAI_GOOGLE_CPAS || '',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID_70MAI_GOOGLE_CPAS || '',
});

const get70maiFbCpasConfig = (): FirebaseConfig => ({
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY_70MAI_FB_CPAS || '',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN_70MAI_FB_CPAS || '',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID_70MAI_FB_CPAS || '',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET_70MAI_FB_CPAS || '',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID_70MAI_FB_CPAS || '',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID_70MAI_FB_CPAS || '',
});

const mibroConfig = getMibroConfig();
const maiKolConfig = get70maiKolConfig();
const maiGoogleCpasConfig = get70maiGoogleCpasConfig();
const maiFbCpasConfig = get70maiFbCpasConfig();

let mibroApp: FirebaseApp | null = null;
let maiKolApp: FirebaseApp | null = null;
let maiGoogleCpasApp: FirebaseApp | null = null;
let maiFbCpasApp: FirebaseApp | null = null;

const existingApps = getApps();

if (mibroConfig.apiKey && mibroConfig.projectId) {
  mibroApp = existingApps.find(app => app.name === 'mibro') || initializeApp(mibroConfig, 'mibro');
}

if (maiKolConfig.apiKey && maiKolConfig.projectId) {
  maiKolApp = existingApps.find(app => app.name === '70mai-kol') || initializeApp(maiKolConfig, '70mai-kol');
}

if (maiGoogleCpasConfig.apiKey && maiGoogleCpasConfig.projectId) {
  maiGoogleCpasApp = existingApps.find(app => app.name === '70mai-google-cpas') || initializeApp(maiGoogleCpasConfig, '70mai-google-cpas');
}

if (maiFbCpasConfig.apiKey && maiFbCpasConfig.projectId) {
  maiFbCpasApp = existingApps.find(app => app.name === '70mai-fb-cpas') || initializeApp(maiFbCpasConfig, '70mai-fb-cpas');
}

export const mibroAuth = mibroApp ? getAuth(mibroApp) : null;
export const mibroDb = mibroApp ? getFirestore(mibroApp) : null;
export const mibroRtdb = mibroApp ? getDatabase(mibroApp) : null;

export const maiKolAuth = maiKolApp ? getAuth(maiKolApp) : null;
export const maiKolDb = maiKolApp ? getFirestore(maiKolApp) : null;

export const maiGoogleCpasAuth = maiGoogleCpasApp ? getAuth(maiGoogleCpasApp) : null;
export const maiGoogleCpasDb = maiGoogleCpasApp ? getFirestore(maiGoogleCpasApp) : null;

export const maiFbCpasAuth = maiFbCpasApp ? getAuth(maiFbCpasApp) : null;
export const maiFbCpasDb = maiFbCpasApp ? getFirestore(maiFbCpasApp) : null;

export const auth = mibroAuth;
export const db = mibroDb;

export function getFirebaseForBrand(brandId: string, channelId?: string): { 
  auth: Auth | null; 
  db: Firestore | null; 
  app: FirebaseApp | null;
  projectId: string;
} {
  console.log('[Firebase] getFirebaseForBrand called:', { brandId, channelId });
  console.log('[Firebase] App initialization status:', {
    mibroApp: !!mibroApp,
    maiKolApp: !!maiKolApp,
    maiGoogleCpasApp: !!maiGoogleCpasApp,
    maiFbCpasApp: !!maiFbCpasApp,
  });
  console.log('[Firebase] Config status:', {
    mibroApiKey: !!mibroConfig.apiKey,
    mibroProjectId: mibroConfig.projectId,
    maiKolApiKey: !!maiKolConfig.apiKey,
    maiKolProjectId: maiKolConfig.projectId,
    maiGoogleCpasApiKey: !!maiGoogleCpasConfig.apiKey,
    maiGoogleCpasProjectId: maiGoogleCpasConfig.projectId,
    maiFbCpasApiKey: !!maiFbCpasConfig.apiKey,
    maiFbCpasProjectId: maiFbCpasConfig.projectId,
  });
  
  if (brandId === '70mai') {
    if (channelId === 'youtube-kol' && maiKolApp && maiKolAuth && maiKolDb) {
      console.log('[Firebase] Using 70mai KOL configuration');
      return { auth: maiKolAuth, db: maiKolDb, app: maiKolApp, projectId: maiKolConfig.projectId };
    }
    if (channelId === 'google-cpas' && maiGoogleCpasApp && maiGoogleCpasAuth && maiGoogleCpasDb) {
      console.log('[Firebase] Using 70mai Google CPAS configuration');
      return { auth: maiGoogleCpasAuth, db: maiGoogleCpasDb, app: maiGoogleCpasApp, projectId: maiGoogleCpasConfig.projectId };
    }
    if (channelId === 'fb-cpas' && maiFbCpasApp && maiFbCpasAuth && maiFbCpasDb) {
      console.log('[Firebase] Using 70mai FB CPAS configuration');
      return { auth: maiFbCpasAuth, db: maiFbCpasDb, app: maiFbCpasApp, projectId: maiFbCpasConfig.projectId };
    }
  }
  console.log('[Firebase] Using Mibro configuration (default)');
  return { 
    auth: mibroAuth, 
    db: mibroDb, 
    app: mibroApp, 
    projectId: mibroConfig.projectId 
  };
}

export default mibroApp;
