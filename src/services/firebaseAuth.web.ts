import {
  GithubAuthProvider,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import type { AuthUser } from './firebaseAuth.types';
import { getFirebaseWebAuth, getFirebaseWebAuthSetupError } from './firebaseWebAuth';

export function getFirebaseAuthSetupError(): string | null {
  return getFirebaseWebAuthSetupError();
}

export function subscribeToFirebaseUser(listener: (user: AuthUser | null) => void) {
  return onAuthStateChanged(getFirebaseWebAuth(), (user) => {
    listener(user ? toAuthUser(user) : null);
  });
}

export async function signInWithGoogle() {
  const result = await signInWithPopup(getFirebaseWebAuth(), new GoogleAuthProvider());
  return toAuthUser(result.user);
}

export async function signInWithGitHub() {
  const auth = getFirebaseWebAuth();
  const provider = new GithubAuthProvider();
  const result = await signInWithPopup(auth, provider);
  return toAuthUser(result.user);
}

export function signOutFirebaseUser() {
  return signOut(getFirebaseWebAuth());
}

function toAuthUser(user: import('firebase/auth').User): AuthUser {
  return {
    displayName: user.displayName,
    email: user.email,
  };
}
