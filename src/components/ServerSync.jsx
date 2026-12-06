import { useEffect } from "react";
import { useSession, useUI } from "../stores/sessionStore";
import { useCartStore } from "../stores/cartStore";
import { isDemo, request, errorMessage } from "../services/api";
// The API-mode contract uses an idempotent cart replacement endpoint after merging.
// No private authentication tokens are persisted in browser storage.
export default function ServerSync() {
  const userId = useSession((state) => state.user?.id);
  useEffect(() => {
    if (isDemo || !userId) return;
    let active = true;
    let unsubscribe;
    let timer;
    let queue = Promise.resolve();
    const controller = new AbortController();
    const notify = useUI.getState().notify;
    request("cart/merge/", {
      method: "POST",
      body: { items: useCartStore.getState().lines },
      signal: controller.signal,
    })
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.items))
          useCartStore.setState({ lines: data.items });
        let previous = useCartStore.getState().lines;
        unsubscribe = useCartStore.subscribe((state) => {
          if (state.lines === previous) return;
          previous = state.lines;
          clearTimeout(timer);
          timer = setTimeout(() => {
            const items = state.lines;
            queue = queue
              .then(() =>
                request("cart/", {
                  method: "PUT",
                  body: { items },
                  signal: controller.signal,
                }),
              )
              .catch((error) => {
                if (active && error.name !== "AbortError")
                  notify(`Bag sync needs attention: ${errorMessage(error)}`);
              });
          }, 400);
        });
      })
      .catch((error) => {
        if (active && error.name !== "AbortError")
          notify(`Your bag is saved locally. ${errorMessage(error)}`);
      });
    return () => {
      active = false;
      controller.abort();
      unsubscribe?.();
      clearTimeout(timer);
    };
  }, [userId]);
  return null;
}
