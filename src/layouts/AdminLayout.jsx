import { useState, useEffect, useRef } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { Brand } from "../components/Header";
import Icon from "../components/Icon";
import { useSession } from "../stores/sessionStore";
import { AdminPermission } from "../components/RouteGuards";
import { canAccess } from "../utils/permissions";
import { DemoNotice } from "../components/UI";
import { useSignOut } from "../services/auth";
const adminNavigation = [
  [
    "OPERATIONS",
    [
      ["dashboard", "Overview", "dashboard"],
      ["orders", "Orders", "bag"],
      ["kitchen", "Kitchen queue", "kitchen"],
      ["deliveries", "Deliveries", "truck"],
    ],
  ],
  [
    "YOUR MENU",
    [
      ["menu", "Meals", "food"],
      ["categories", "Categories", "filter"],
      ["menu-options", "Meal options", "plus"],
      ["promotions", "Promotions", "tag"],
    ],
  ],
  [
    "YOUR BUSINESS",
    [
      ["payments", "Payments", "receipt"],
      ["customers", "Customers", "users"],
      ["staff", "Team & permissions", "shield"],
      ["reports", "Reports", "chart"],
      ["delivery-zones", "Delivery zones", "pin"],
    ],
  ],
  [
    "WORKSPACE",
    [
      ["notifications", "Notifications", "bell"],
      ["settings", "Restaurant settings", "settings"],
      ["profile", "Your profile", "user"],
    ],
  ],
];
export default function AdminLayout() {
  const session = useSession();
  const signOut = useSignOut();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(
    () => window.matchMedia("(max-width: 900px)").matches,
  );
  const sidebar = useRef(null);
  const toggle = useRef(null);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 900px)");
    const change = (event) => setMobile(event.matches);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    if (open) sidebar.current?.querySelector("button")?.focus();
  }, [open]);
  function closeNavigation() {
    setOpen(false);
    toggle.current?.focus();
  }

  const title =
    adminNavigation
      .flatMap(([, items]) => items)
      .find(([path]) => location.pathname.startsWith(`/admin/${path}`))?.[1] ||
    "Workspace";
  return (
    <div className="admin-shell">
      <aside
        ref={sidebar}
        id="workspace-navigation"
        inert={mobile && !open}
        aria-hidden={mobile && !open}
        onKeyDown={(event) => {
          if (event.key === "Escape") closeNavigation();
        }}
        className={`admin-sidebar ${open ? "open" : ""}`}
      >
        <div className="admin-sidebar-brand">
          <Brand />
          <button
            className="mobile-toggle icon-button"
            aria-label="Close workspace navigation"
            onClick={closeNavigation}
          >
            <Icon name="close" />
          </button>
        </div>
        <span className="workspace-label">RESTAURANT WORKSPACE</span>
        <nav aria-label="Restaurant navigation">
          {adminNavigation.map(([group, items]) => (
            <div className="admin-nav-group" key={group}>
              <span>{group}</span>
              {items
                .filter(
                  ([path]) =>
                    session.user?.role === "admin" ||
                    canAccess(session.user, `/admin/${path}`),
                )
                .map(([path, label, icon]) => (
                  <NavLink
                    end={path === "menu"}
                    key={path}
                    to={`/admin/${path}`}
                    onClick={closeNavigation}
                  >
                    <Icon name={icon} size={18} />
                    {label}
                  </NavLink>
                ))}
            </div>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <Link to="/">
            <Icon name="external" size={17} />
            View storefront
          </Link>
          <button
            onClick={async () => {
              if (await signOut()) navigate("/admin/login");
            }}
          >
            <Icon name="logout" size={17} />
            Sign out
          </button>
        </div>
      </aside>
      {open && (
        <button
          className="sidebar-backdrop"
          aria-label="Close navigation"
          onClick={closeNavigation}
        />
      )}
      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <button
              className="mobile-toggle icon-button"
              aria-label="Open workspace navigation"
              ref={toggle}
              aria-expanded={open}
              aria-controls="workspace-navigation"
              onClick={() => setOpen(true)}
            >
              <Icon name="menu" />
            </button>
            <span>
              Restaurant <Icon name="chevron" size={13} />
              <strong>{title}</strong>
            </span>
          </div>
          <div>
            <Link
              to="/admin/notifications"
              className="icon-button"
              aria-label="Notifications"
            >
              <Icon name="bell" />
            </Link>
            <Link
              className="admin-avatar"
              to="/admin/profile"
              aria-label="Your profile"
            >
              {session.user?.name.slice(0, 1)}
            </Link>
          </div>
        </header>
        <div className="admin-content">
          <DemoNotice>
            Interactive workspace preview · sample operations only. Role
            restrictions here are UI previews; Django must enforce production
            permissions.
          </DemoNotice>
          <AdminPermission>
            <Outlet />
          </AdminPermission>
        </div>
        <div className="admin-footer">
          Feast Republic · A little care behind every order.
        </div>
      </div>
    </div>
  );
}
