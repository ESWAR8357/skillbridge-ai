import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError, type AccountSession, type AuthConfig } from "./api";
import { initial, type Progress } from "./domain";
const emptyConfig: AuthConfig = {
  google: false,
  phone: false,
  firebase: null,
  ai: false,
};
export function useAccount() {
  const [account, setAccount] = useState<AccountSession["user"] | null>(null),
    [progress, setProgress] = useState<Progress>(() =>
      structuredClone(initial),
    ),
    [config, setConfig] = useState(emptyConfig),
    [booting, setBooting] = useState(true),
    [serviceError, setServiceError] = useState(""),
    [saveState, setSaveState] = useState<"saved" | "saving" | "error">("saved"),
    [saveError, setSaveError] = useState("");
  const current = useRef(progress),
    revision = useRef(0),
    owner = useRef<string | null>(null),
    queue = useRef(Promise.resolve()),
    generation = useRef(0),
    sequence = useRef(0);
  const accept = useCallback((data: AccountSession) => {
    generation.current++;
    sequence.current = 0;
    queue.current = Promise.resolve();
    owner.current = data.user.id;
    revision.current = data.revision;
    current.current = data.progress;
    setProgress(data.progress);
    setAccount(data.user);
    setSaveState("saved");
    setSaveError("");
    setServiceError("");
    localStorage.removeItem("skillbridge");
  }, []);
  const restore = useCallback(async () => {
    setBooting(true);
    setServiceError("");
    try {
      const cfg = await api<AuthConfig>("/config");
      setConfig(cfg);
      try {
        accept(await api("/session"));
      } catch (error) {
        if (!(error instanceof ApiError && error.status === 401)) throw error;
        generation.current++;
        owner.current = null;
        current.current = structuredClone(initial);
        setAccount(null);
        setProgress(current.current);
        setSaveState("saved");
        setSaveError("");
      }
    } catch (error) {
      setServiceError((error as Error).message);
    } finally {
      setBooting(false);
    }
  }, [accept]);
  useEffect(() => {
    void restore();
  }, [restore]);
  function update(next: Progress) {
    if (!owner.current) return;
    current.current = next;
    setProgress(next);
    setSaveState("saving");
    setSaveError("");
    const turn = generation.current,
      seq = ++sequence.current,
      userId = owner.current;
    queue.current = queue.current
      .catch(() => {})
      .then(async () => {
        if (turn !== generation.current) return;
        try {
          const result = await api("/progress", "PUT", {
            userId,
            progress: next,
            revision: revision.current,
          });
          if (turn !== generation.current) return;
          revision.current = result.revision;
          if (seq === sequence.current) setSaveState("saved");
          setAccount(result.user);
        } catch (error) {
          if (turn !== generation.current) return;
          setSaveState("error");
          setSaveError((error as Error).message);
          if (error instanceof ApiError && error.status === 401) {
            owner.current = null;
            setAccount(null);
            setServiceError(
              "Your session expired. Sign in again. Unsaved changes were not uploaded.",
            );
          }
          throw error;
        }
      });
    // Attach a handler immediately: failures are displayed and retried explicitly.
    void queue.current.catch(() => {});
  }
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (saveState !== "saved") {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [saveState]);
  async function logout() {
    if (saveState !== "saved")
      throw new Error(
        "Wait for progress to save, or retry the failed save before signing out.",
      );
    await queue.current.catch(() => {});
    await api("/logout", "POST");
    generation.current++;
    owner.current = null;
    setAccount(null);
    const blank = structuredClone(initial);
    current.current = blank;
    setProgress(blank);
    localStorage.removeItem("skillbridge");
    try {
      const { clearIdentitySession } = await import("./identity");
      await clearIdentitySession();
    } catch {
      /* App session is revoked even if the identity provider cannot be reached. */
    }
  }
  return {
    account,
    progress,
    config,
    booting,
    serviceError,
    saveState,
    saveError,
    accept,
    restore,
    update,
    logout,
    retrySave: () => update(current.current),
    current,
  };
}
