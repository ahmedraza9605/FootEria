import { useCallback, useEffect, useState } from "react";

import { fetchCustomerOrders } from "@/services/orderService";
import { useOrdersStore } from "@/store/ordersStore";

export function useCustomerOrders(customerUid: string | null) {
  const orders = useOrdersStore((state) => state.orders);
  const setOrders = useOrdersStore((state) => state.setOrders);
  const [loading, setLoading] = useState(Boolean(customerUid));
  const [error, setError] = useState<string | null>(null);
  const [refreshVersion, setRefreshVersion] = useState(0);

  const refresh = useCallback(() => {
    setRefreshVersion((version) => version + 1);
  }, []);

  useEffect(() => {
    let active = true;

    if (!customerUid) {
      setOrders([]);
      setLoading(false);
      setError(null);
      return () => {
        active = false;
      };
    }

    setOrders([]);
    setLoading(true);
    setError(null);

    void fetchCustomerOrders(customerUid)
      .then((customerOrders) => {
        if (active) setOrders(customerOrders);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load your orders.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [customerUid, refreshVersion, setOrders]);

  return { orders, loading, error, refresh };
}
