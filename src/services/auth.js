import { useQueryClient } from "@tanstack/react-query";
import { useSession, useUI } from "../stores/sessionStore";
import { isDemo, request, errorMessage } from "./api";
export function useSignOut() {
  const client = useQueryClient();
  const logout = useSession((state) => state.logout);
  const notify = useUI((state) => state.notify);
  return async () => {
    try {
      if (!isDemo) await request("auth/logout/", { method: "POST" });
      logout();
      client.clear();
      return true;
    } catch (error) {
      notify(errorMessage(error));
      return false;
    }
  };
}
