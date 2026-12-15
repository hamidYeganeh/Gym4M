"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "../auth/auth.hooks";
import { paymentsClient as api } from "./payments.client";
import { keys } from "./payments.keys";
import type { Portal } from "./payments.dto";
export function useLedger(p: Portal) {
  const user = useSession(p).data?.user.id ?? "";
  const cache = useQueryClient();
  const list = useQuery({
    queryKey: keys.ledger(p, user),
    queryFn: () => api.ledger(p),
    enabled: !!user,
  });
  const reconcile = useMutation({
    mutationFn: api.reconcile,
    onSuccess: () =>
      Promise.all(
        [keys.all, ["clubs"], ["admin", "users"]].map((queryKey) =>
          cache.invalidateQueries({ queryKey }),
        ),
      ),
  });
  const payout = useMutation({
    mutationFn: api.payout,
    onSuccess: () => cache.invalidateQueries({ queryKey: keys.all }),
  });
  const refund = useMutation({
    mutationFn: api.refund,
    onSettled: () => cache.invalidateQueries({ queryKey: keys.all }),
  });
  return { list, reconcile, payout, refund };
}
export function useCheckout() {
  return useMutation({ mutationFn: api.checkout });
}
