import { initializeApp, getApps } from "firebase/app";
import {
  getAuth,
  setPersistence,
  browserSessionPersistence,
  GoogleAuthProvider,
  signInWithPopup,
  linkWithPopup,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  linkWithPhoneNumber,
  signOut,
  type ConfirmationResult,
} from "firebase/auth";
import type { AuthConfig } from "./api";
export async function identityClient(config: AuthConfig) {
  if (!config.firebase)
    throw new Error("Google sign-in is not available yet. Please use email.");
  const app = getApps()[0] || initializeApp(config.firebase);
  const auth = getAuth(app);
  await auth.authStateReady();
  await setPersistence(auth, browserSessionPersistence);
  return auth;
}
export async function googleSignIn(
  config: AuthConfig,
  linkedUid?: string | null,
) {
  const auth = await identityClient(config);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const result =
    linkedUid && auth.currentUser?.uid === linkedUid
      ? await linkWithPopup(auth.currentUser, provider)
      : await signInWithPopup(auth, provider);
  return result.user.getIdToken(true);
}
export async function sendPhoneCode(
  config: AuthConfig,
  number: string,
  container: HTMLElement,
  linkedUid?: string | null,
): Promise<{ confirmation: ConfirmationResult; clear: () => void }> {
  if (!config.phone)
    throw new Error("SMS sign-in is not enabled. Use Google or email.");
  const auth = await identityClient(config);
  const verifier = new RecaptchaVerifier(auth, container, { size: "normal" });
  try {
    const confirmation =
      linkedUid && auth.currentUser?.uid === linkedUid
        ? await linkWithPhoneNumber(auth.currentUser, number, verifier)
        : await signInWithPhoneNumber(auth, number, verifier);
    return { confirmation, clear: () => verifier.clear() };
  } catch (error) {
    verifier.clear();
    throw error;
  }
}
export async function clearIdentitySession() {
  if (getApps().length) await signOut(getAuth());
}
