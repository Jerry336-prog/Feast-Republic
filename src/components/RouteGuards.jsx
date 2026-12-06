import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSession } from "../stores/sessionStore";
import { canAccess } from "../utils/permissions";
export function RequireCustomer() {
  const user = useSession((state) => state.user);
  const location = useLocation();
  return user ? (
    <Outlet />
  ) : (
    <Navigate
      replace
      to={`/login?next=${encodeURIComponent(location.pathname)}`}
    />
  );
}
export function RequireAdmin() {
  const session = useSession();
  const location = useLocation();
  if (!session.user)
    return (
      <Navigate to="/admin/login" replace state={{ next: location.pathname }} />
    );
  return ["admin", "staff"].includes(session.user.role) ? (
    <Outlet />
  ) : (
    <Navigate to="/admin/unauthorized" replace />
  );
}

export function AdminPermission({ children }) {
  const user = useSession((state) => state.user);
  const { pathname } = useLocation();
  return !canAccess(user, pathname) ? (
    <Navigate to="/admin/unauthorized" replace />
  ) : (
    children
  );
}
