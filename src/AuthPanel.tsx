import { useEffect, useRef, useState } from "react";
import { ArrowRight, GraduationCap, ShieldCheck } from "lucide-react";
import type { ConfirmationResult } from "firebase/auth";
import { api, type AccountSession, type AuthConfig } from "./api";
export function AuthPanel({
  config,
  onComplete,
  linkUid,
  linkMode = false,
}: {
  config: AuthConfig;
  onComplete: (data: AccountSession) => void;
  linkUid?: string | null;
  linkMode?: boolean;
}) {
  const [register, setRegister] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [phone, setPhone] = useState(""),
    [code, setCode] = useState(""),
    [consent, setConsent] = useState(false),
    [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null),
    [phoneOpen, setPhoneOpen] = useState(false),
    [notice, setNotice] = useState("");
  const captcha = useRef<HTMLDivElement>(null),
    cleanup = useRef<(() => void) | undefined>(undefined),
    cooldownRef = useRef(0);
  const [cooldown, setCooldown] = useState(0);
  useEffect(() => () => cleanup.current?.(), []);
  useEffect(() => {
    if (!cooldown) return;
    const timer = setInterval(
      () =>
        setCooldown(
          Math.max(0, Math.ceil((cooldownRef.current - Date.now()) / 1000)),
        ),
      1000,
    );
    return () => clearInterval(timer);
  }, [cooldown > 0]);
  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await action();
    } catch (error) {
      const code = (error as { code?: string }).code;
      setError(
        code === "auth/popup-closed-by-user"
          ? "Google sign-in was closed. Please try again."
          : code === "auth/invalid-verification-code"
            ? "That verification code is incorrect. Try again."
            : code === "auth/too-many-requests"
              ? "Too many attempts. Please wait before trying again."
              : error instanceof Error
                ? error.message
                : "Unable to sign in.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function finish(idToken: string) {
    const data = await api(linkMode ? "/auth/link" : "/auth/firebase", "POST", {
      idToken,
    });
    onComplete(data);
  }
  return (
    <section className="card auth-panel" aria-busy={busy}>
      <h2>
        {linkMode
          ? "Connect another sign-in method"
          : register
            ? "Create your account"
            : "Welcome back"}
      </h2>
      <p>
        {linkMode
          ? "Your existing progress will stay with this account."
          : "Sign in to save your learning progress across devices."}
      </p>
      <button
        className="secondary provider-button"
        disabled={busy || !config.google}
        onClick={() =>
          void run(async () => {
            const { googleSignIn } = await import("./identity");
            await finish(
              await googleSignIn(config, linkMode ? linkUid : undefined),
            );
          })
        }
      >
        <span aria-hidden="true" className="google-mark">
          G
        </span>
        {linkMode ? "Connect Google" : "Continue with Google"}
      </button>
      {!config.google && (
        <p className="availability-note">
          Google sign-in is awaiting provider configuration. Email access is
          available.
        </p>
      )}
      <button
        className="secondary provider-button"
        disabled={busy || !config.phone}
        onClick={() => {
          setPhoneOpen(!phoneOpen);
          setError("");
        }}
      >
        {linkMode ? "Connect phone number" : "Continue with phone number"}
      </button>
      {!config.phone && (
        <p className="availability-note">
          Phone verification is unavailable while SMS billing is disabled.
        </p>
      )}
      {phoneOpen && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void run(async () => {
              if (confirmation) {
                const result = await confirmation.confirm(code);
                await finish(await result.user.getIdToken(true));
                cleanup.current?.();
                return;
              }
              if (!/^\+[1-9]\d{7,14}$/.test(phone))
                throw new Error(
                  "Use international format, for example +919876543210.",
                );
              if (!consent)
                throw new Error(
                  "Please consent to receiving a verification SMS.",
                );
              cleanup.current?.();
              const { sendPhoneCode } = await import("./identity");
              const result = await sendPhoneCode(
                config,
                phone,
                captcha.current!,
                linkMode ? linkUid : undefined,
              );
              cleanup.current = result.clear;
              setConfirmation(result.confirmation);
              cooldownRef.current = Date.now() + 60000;
              setCooldown(60);
              setNotice("Verification code sent. Check your phone.");
            });
          }}
        >
          <label className="field">
            Phone number
            <input
              type="tel"
              autoComplete="tel"
              value={phone}
              readOnly={Boolean(confirmation)}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91…"
              required
            />
          </label>
          {!confirmation ? (
            <label className="check-row">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              I agree to receive a verification SMS. My number is sent to Google
              for verification and abuse prevention. Standard SMS rates may
              apply.
            </label>
          ) : (
            <label className="field">
              Verification code
              <input
                value={code}
                onChange={(e) =>
                  setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                autoComplete="one-time-code"
                inputMode="numeric"
                pattern="[0-9]{6}"
                required
              />
            </label>
          )}
          <div ref={captcha} />
          <button
            className="primary"
            disabled={busy || (!confirmation && !consent)}
          >
            {busy
              ? "Please wait…"
              : confirmation
                ? "Verify & continue"
                : "Send verification code"}
          </button>
          {confirmation && (
            <button
              type="button"
              className="text-button"
              disabled={busy || cooldown > 0}
              onClick={() => {
                cleanup.current?.();
                setConfirmation(null);
                setCode("");
                setNotice("Enter your number and request a new code.");
              }}
            >
              {cooldown
                ? `Request a new code in ${cooldown}s`
                : "Change number or resend"}
            </button>
          )}
        </form>
      )}
      {!linkMode && (
        <>
          <div className="auth-divider">or use your email</div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              void run(async () => {
                const session = await api(
                  "/auth/" + (register ? "register" : "login"),
                  "POST",
                  {
                    email: String(form.get("email")),
                    password: String(form.get("password")),
                    ...(register ? { name: String(form.get("name")) } : {}),
                  },
                );
                onComplete(session);
              });
            }}
          >
            {register && (
              <label className="field">
                Full name
                <input
                  name="name"
                  autoComplete="name"
                  required
                  maxLength={60}
                />
              </label>
            )}
            <label className="field">
              Email
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                maxLength={254}
              />
            </label>
            <label className="field">
              Password
              <input
                type="password"
                name="password"
                autoComplete={register ? "new-password" : "current-password"}
                required
                minLength={12}
                maxLength={72}
              />
            </label>
            {register && (
              <small>
                Use at least 12 characters (maximum 72 UTF-8 bytes).
              </small>
            )}
            <button className="primary provider-button" disabled={busy}>
              {busy ? "Connecting…" : register ? "Create account" : "Sign in"}
              <ArrowRight size={16} />
            </button>
          </form>
          <button
            className="text-button"
            disabled={busy}
            onClick={() => {
              setRegister(!register);
              setError("");
            }}
          >
            {register
              ? "Already have an account? Sign in"
              : "New here? Create an account"}
          </button>
        </>
      )}
      {error && (
        <p role="alert" className="auth-error">
          {error}
        </p>
      )}
      {notice && <p role="status">{notice}</p>}
      <p className="privacy">
        <ShieldCheck size={15} /> Secure sign-in. Private account progress.
      </p>
    </section>
  );
}
export function PublicEntry({
  config,
  onComplete,
  serviceError,
  retry,
}: {
  config: AuthConfig;
  onComplete: (data: AccountSession) => void;
  serviceError: string;
  retry: () => void;
}) {
  const [showAuth, setShowAuth] = useState(false);
  return (
    <>
      <header className="landing-nav">
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            setShowAuth(false);
          }}
        >
          <span className="brand-icon">
            <GraduationCap />
          </span>
          SkillBridge <b>AI</b>
        </a>
        <button className="primary" onClick={() => setShowAuth(true)}>
          Sign in <ArrowRight size={16} />
        </button>
      </header>
      {serviceError && (
        <div role="alert" className="service-error">
          {serviceError}
          <button onClick={retry}>Try again</button>
        </div>
      )}
      {showAuth ? (
        <main className="auth-layout">
          <div>
            <span className="eyebrow">YOUR CAREER, CONNECTED</span>
            <h1>
              One account.
              <br />
              Every step forward.
            </h1>
            <p>
              Keep your assessments, milestones, and learning progress together,
              wherever you sign in.
            </p>
          </div>
          <AuthPanel config={config} onComplete={onComplete} />
        </main>
      ) : (
        <main className="landing">
          <span className="eyebrow">YOUR AMBITION. A CLEARER DIRECTION.</span>
          <h1>
            Your next chapter.
            <br />
            <em>Built on your skills.</em>
          </h1>
          <p>
            Bridge the gap between education and employment.
            <br />
            Practice with purpose and build a learning plan that moves with you.
          </p>
          <button className="primary big" onClick={() => setShowAuth(true)}>
            Get started <ArrowRight size={18} />
          </button>
          <small>
            Your own account. Progress saved securely across devices.
          </small>
          <div className="landing-cards">
            {[
              [
                "01",
                "Know where you stand",
                "Your readiness, grounded in your actual assessments.",
              ],
              [
                "02",
                "Make every session count",
                "Turn feedback into your next learning milestone.",
              ],
              [
                "03",
                "Pick up where you left off",
                "Your account keeps your progress in sync.",
              ],
            ].map(([n, t, d]) => (
              <article key={n}>
                <span>{n}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </article>
            ))}
          </div>
        </main>
      )}
    </>
  );
}
