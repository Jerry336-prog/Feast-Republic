import { Suspense, useEffect } from "react";
import {
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { pages, customerRoutes, accountRoutes, adminRoutes } from "./routes";
import SiteLayout from "./layouts/SiteLayout";
import AccountLayout from "./layouts/AccountLayout";
import AdminLayout from "./layouts/AdminLayout";
import { RequireCustomer, RequireAdmin } from "./components/RouteGuards";
import { Loading, Toast, ErrorBoundary, FormMessage } from "./components/UI";
import { useSession } from "./stores/sessionStore";
import { isDemo, request } from "./services/api";
import ServerSync from "./components/ServerSync";
import "./App.css";
import "./styles/frontend.css";
import "./styles/responsive.css";
function RouteEffects() {
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    if (window.location.hash.startsWith("#/")) {
      let path = window.location.hash.slice(1);
      if (path === "/track") path = "/track-order";
      navigate(path, { replace: true });
    }
  }, [navigate]);
  useEffect(() => {
    window.scrollTo(0, 0);
    const words = location.pathname.split("/").filter(Boolean);
    const title = words.length
      ? words.map((word) => word.replaceAll("-", " ")).join(" · ")
      : "Good food. Great company.";
    document.title = `${title.charAt(0).toUpperCase() + title.slice(1)} | Feast Republic`;
    const robots = document.querySelector('meta[name="robots"]');
    if (robots)
      robots.content =
        /^\/(admin|account|payment|order|reset-password|track-order\/)/.test(
          location.pathname,
        )
          ? "noindex,nofollow"
          : "index,follow";
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [location.pathname]);
  return null;
}
function Bootstrap({ children }) {
  const setUser = useSession((state) => state.setUser);
  const user = useSession((state) => state.user);
  const query = useQuery({
    queryKey: ["session"],
    queryFn: () => request("auth/me/"),
    enabled: !isDemo,
    retry: false,
  });
  useEffect(() => {
    if (query.data) setUser(query.data);
  }, [query.data, setUser]);
  if (!isDemo && (query.isPending || (query.data && !user)))
    return (
      <div className="container section">
        <Loading />
      </div>
    );
  return (
    <>
      {!isDemo &&
        query.isError &&
        ![401, 403].includes(query.error?.status) && (
          <div className="container">
            <FormMessage
              error
              message="The restaurant connection is unavailable. Please refresh in a moment."
            />
          </div>
        )}
      {children}
    </>
  );
}
function renderRoute([path, name, props]) {
  const Page = pages[name];
  return <Route key={path} path={path} element={<Page {...props} />} />;
}
export default function App() {
  const Auth = pages.Auth;
  const NotFound = pages.NotFound;
  const Unauthorized = pages.Unauthorized;
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <Bootstrap>
          <ServerSync />
          <RouteEffects />
          <Suspense
            fallback={
              <div className="container section">
                <Loading />
              </div>
            }
          >
            <Routes>
              <Route element={<SiteLayout />}>
                {customerRoutes.map(renderRoute)}
                <Route
                  path="/track"
                  element={<Navigate replace to="/track-order" />}
                />
                <Route element={<RequireCustomer />}>
                  <Route path="/account" element={<AccountLayout />}>
                    <Route index element={<Navigate replace to="orders" />} />
                    {accountRoutes.map(renderRoute)}
                  </Route>
                </Route>
                <Route path="*" element={<NotFound />} />
              </Route>
              <Route path="/admin/login" element={<Auth admin />} />
              <Route path="/admin/unauthorized" element={<Unauthorized />} />
              <Route element={<RequireAdmin />}>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<Navigate replace to="dashboard" />} />
                  {adminRoutes.map(renderRoute)}
                  <Route path="*" element={<NotFound />} />
                </Route>
              </Route>
            </Routes>
          </Suspense>
          <Toast />
        </Bootstrap>
      </MotionConfig>
    </ErrorBoundary>
  );
}
