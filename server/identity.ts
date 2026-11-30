import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
export async function verifyProviderToken(token: string) {
  if (!process.env.FIREBASE_PROJECT_ID)
    throw Object.assign(
      new Error("Google and phone sign-in are not configured."),
      { status: 503 },
    );
  if (
    process.env.NODE_ENV === "production" &&
    process.env.FIREBASE_AUTH_EMULATOR_HOST
  )
    throw new Error("Authentication emulator is forbidden in production.");
  const app =
    getApps().find((a) => a.name === "skillbridge-identity") ||
    initializeApp(
      { projectId: process.env.FIREBASE_PROJECT_ID },
      "skillbridge-identity",
    );
  try {
    return await getAuth(app).verifyIdToken(token);
  } catch {
    throw Object.assign(
      new Error("Sign-in could not be verified. Please try again."),
      { status: 401 },
    );
  }
}
export function publicAuthConfig() {
  const google = Boolean(
    process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_WEB_API_KEY &&
    process.env.FIREBASE_AUTH_DOMAIN,
  );
  return {
    google,
    phone: google && process.env.PHONE_AUTH_ENABLED === "true",
    firebase: google
      ? {
          projectId: process.env.FIREBASE_PROJECT_ID,
          apiKey: process.env.FIREBASE_WEB_API_KEY,
          authDomain: process.env.FIREBASE_AUTH_DOMAIN,
          appId: process.env.FIREBASE_WEB_APP_ID,
        }
      : null,
    ai:
      process.env.ENABLE_LIVE_AI === "true" &&
      Boolean(process.env.OPENAI_API_KEY),
  };
}
