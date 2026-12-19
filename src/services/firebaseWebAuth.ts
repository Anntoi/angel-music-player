import { getApp, getApps, initializeApp, type FirebaseOptions } from 'firebase/app';
import { getAuth } from 'firebase/auth';

export function getFirebaseWebAuthSetupError(): string | null {
  const missing = [
    ['EXPO_PUBLIC_FIREBASE_API_KEY', process.env.EXPO_PUBLIC_FIREBASE_API_KEY],
    ['EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN', process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN],
    ['EXPO_PUBLIC_FIREBASE_PROJECT_ID', process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID],
    ['EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID', process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID],
    ['EXPO_PUBLIC_FIREBASE_APP_ID', process.env.EXPO_PUBLIC_FIREBASE_APP_ID],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);

  return missing.length > 0
    ? `Configuration Firebase Web manquante : ${missing.join(', ')}. Renseigne ces valeurs dans .env.local.`
    : null;
}

function requiredPublicEnv(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`Configuration Firebase Web manquante : ${name}. Renseigne les valeurs dans .env.local.`);
  }
  return value;
}

export function getFirebaseWebAuth() {
  const config: FirebaseOptions = {
    apiKey: requiredPublicEnv('EXPO_PUBLIC_FIREBASE_API_KEY', process.env.EXPO_PUBLIC_FIREBASE_API_KEY),
    authDomain: requiredPublicEnv('EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN', process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN),
    projectId: requiredPublicEnv('EXPO_PUBLIC_FIREBASE_PROJECT_ID', process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID),
    messagingSenderId: requiredPublicEnv(
      'EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
      process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    ),
    appId: requiredPublicEnv('EXPO_PUBLIC_FIREBASE_APP_ID', process.env.EXPO_PUBLIC_FIREBASE_APP_ID),
  };
  const app = getApps().length > 0 ? getApp() : initializeApp(config);

  return getAuth(app);
}
