import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCartStore } from "../stores/cartStore";
import { useSession, useUI } from "../stores/sessionStore";
import { isDemo, request, errorMessage } from "../services/api";
export default function useFavourites() {
  const local = useCartStore((state) => state.favourites);
  const toggleLocal = useCartStore((state) => state.toggleFavourite);
  const user = useSession((state) => state.user);
  const client = useQueryClient();
  const notify = useUI((state) => state.notify);
  const query = useQuery({
    queryKey: ["favourites", user?.id],
    enabled: !isDemo && !!user,
    queryFn: async ({ signal }) => {
      const response = await request("favourites/merge/", {
        method: "POST",
        body: { menuIds: useCartStore.getState().favourites },
        signal,
      });
      return (response.results ?? response).map((item) =>
        typeof item === "string" ? item : item.menuId,
      );
    },
  });
  useEffect(() => {
    if (query.data) useCartStore.setState({ favourites: query.data });
  }, [query.data]);
  const mutation = useMutation({
    mutationFn: async (id) => {
      if (local.includes(id))
        return request(`favourites/${id}/`, { method: "DELETE" });
      return request("favourites/", { method: "POST", body: { menuId: id } });
    },
    onSuccess: () =>
      client.invalidateQueries({ queryKey: ["favourites", user?.id] }),
    onError: (error) => notify(errorMessage(error)),
  });
  return {
    favourites: query.data ?? local,
    toggle: (id) => (isDemo || !user ? toggleLocal(id) : mutation.mutate(id)),
    pending: mutation.isPending,
  };
}
