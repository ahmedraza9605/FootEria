import { onAuthStateChanged, User } from "firebase/auth";
import { useCallback, useEffect, useState } from "react";

import {
  CustomerProfile,
  getCustomerProfile,
} from "@/services/customerAuthService";
import { auth } from "@/services/firebase";

type CustomerSession = {
  user: User | null;
  profile: CustomerProfile | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
};

export function useCustomerSession(): CustomerSession {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshVersion, setRefreshVersion] = useState(0);

  const refresh = useCallback(() => {
    setRefreshVersion((version) => version + 1);
  }, []);

  useEffect(() => {
    let active = true;
    let requestId = 0;

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      if (!active) {
        return;
      }

      const currentRequestId = ++requestId;
      setUser(nextUser);
      setProfile(null);
      setError(null);
      setLoading(true);

      if (!nextUser) {
        setLoading(false);
        return;
      }

      void getCustomerProfile(nextUser.uid)
        .then((nextProfile) => {
          if (active && currentRequestId === requestId) {
            setProfile(nextProfile);
            setLoading(false);
          }
        })
        .catch((profileError: unknown) => {
          if (active && currentRequestId === requestId) {
            setError(
              profileError instanceof Error
                ? profileError.message
                : "Unable to load your customer profile.",
            );
            setLoading(false);
          }
        });
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [refreshVersion]);

  return { user, profile, loading, error, refresh };
}
