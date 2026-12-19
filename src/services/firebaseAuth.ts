import {
  GoogleAuthProvider,
  OAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithCredential,
  signInWithPopup,
  signOut,
  type Unsubscribe,
} from '@react-native-firebase/auth';
import {
  GoogleOneTapSignIn,
  isCancelledResponse,
  isSuccessResponse,
} from 'react-native-nitro-google-signin';
import type { AuthUser } from './firebaseAuth.types';

GoogleOneTapSignIn.configure({ webClientId: 'autoDetect' });

export function getFirebaseAuthSetupError(): string | null {
  return null;
}

export function subscribeToFirebaseUser(
  listener: (user: AuthUser | null) => void,
): Unsubscribe {
  return onAuthStateChanged(getAuth(), (user) => {
    listener(user ? toAuthUser(user) : null);
  });
}

export async function signInWithGoogle() {
  await GoogleOneTapSignIn.checkPlayServices();
  const response = await GoogleOneTapSignIn.presentExplicitSignIn();
  if (isCancelledResponse(response)) {
    throw new Error('La connexion Google a été annulée avant son achèvement.');
  }
  if (!isSuccessResponse(response) || !response.data.idToken) {
    throw new Error('Aucun compte Google n’a été sélectionné. Réessayez.');
  }

  const result = await signInWithCredential(
    getAuth(),
    GoogleAuthProvider.credential(response.data.idToken),
  );
  return toAuthUser(result.user);
}

export async function signInWithGitHub() {
  const auth = getAuth();
  const oauthProvider = new OAuthProvider('github.com');
  // The native popup flow needs the serialized provider configuration.
  const provider = {
    providerId: oauthProvider.PROVIDER_ID,
    toObject: () => oauthProvider.toObject(),
  };
  const result = await signInWithPopup(auth, provider);
  return toAuthUser(result.user);
}

export async function signOutFirebaseUser() {
  await signOut(getAuth());
}

function toAuthUser(user: NonNullable<ReturnType<typeof getAuth>['currentUser']>): AuthUser {
  return {
    displayName: user.displayName,
    email: user.email,
  };
}
