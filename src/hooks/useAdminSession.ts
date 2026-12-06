import { onIdTokenChanged, User } from "firebase/auth";
import { useEffect, useState } from "react";

import { hasAdminClaim } from "@/services/adminAuthService";
import { auth } from "@/services/firebase";

type AdminSession = {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
  error: string | null;
};

const INITIAL_SESSION: AdminSession = {
  user: null,
  isAdmin: false,
  loading: true,
  error: null,
};

export function useAdminSession(): AdminSession {
  const [session, setSession] = useState(INITIAL_SESSION);

  useEffect(() => {
    let active = true;
    const unsubscribe = onIdTokenChanged(auth, async (user) => {
      if (!user) {
        if (active) {
          setSession({
            user: null,
            isAdmin: false,
            loading: false,
            error: null,
          });
        }
        return;
      }

      if (active) {
        setSession((current) => ({ ...current, loading: true, error: null }));
      }

      try {
        const isAdmin = await hasAdminClaim(user);
        if (active) {
          setSession({ user, isAdmin, loading: false, error: null });
        }
      } catch (error: unknown) {
        if (active) {
          setSession({
            user,
            isAdmin: false,
            loading: false,
            error:
              error instanceof Error
                ? error.message
                : "Unable to verify administrator access.",
          });
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return session;
}
