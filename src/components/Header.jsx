import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import Icon from "./Icon";
import { useCartStore } from "../stores/cartStore";
import { useSession } from "../stores/sessionStore";
import { useSignOut } from "../services/auth";
export function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Feast Republic home">
      <span className="brand-mark">
        fr
        <span>
          <Icon name="asterisk" size="1em" />
        </span>
      </span>
      <span>
        FEAST
        <br />
        REPUBLIC<span className="brand-dot">®</span>
      </span>
    </Link>
  );
}
export default function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const lines = useCartStore((state) => state.lines);
  const user = useSession((state) => state.user);
  const logout = useSignOut();
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  return (
    <>
      <div className="announcement">
        GOOD FOOD. GREAT MOOD. <span>YOUR NEXT FEAST STARTS HERE.</span>
        <span className="announcement-star">
          <Icon name="asterisk" size="1em" />
        </span>
      </div>
      <header className="site-header">
        <div className="container header-inner">
          <Brand />
          <nav
            className={open ? "main-nav open" : "main-nav"}
            aria-label="Main navigation"
          >
            {[
              ["/", "Home"],
              ["/menu", "Our menu"],
              ["/offers", "Offers"],
              ["/about", "Our story"],
              ["/track-order", "Track order"],
            ].map(([path, title]) => (
              <NavLink
                end={path === "/"}
                to={path}
                key={path}
                onClick={() => setOpen(false)}
              >
                {title}
              </NavLink>
            ))}
            <Link
              className="mobile-account-link"
              to={user ? "/account/orders" : "/login"}
              onClick={() => setOpen(false)}
            >
              My account
            </Link>
          </nav>
          <div className="header-actions">
            <details className="account-dropdown" key={location.pathname}>
              <summary aria-label="Account menu">
                <Icon name="user" />
              </summary>
              <div>
                <strong>
                  {user
                    ? `Hello, ${user.name.split(" ")[0]}`
                    : "Welcome to the republic"}
                </strong>
                {user ? (
                  <>
                    {[
                      ["/account/orders", "My orders"],
                      ["/account/profile", "Profile"],
                      ["/account/addresses", "Addresses"],
                      ["/account/favourites", "Favourites"],
                    ].map(([to, text]) => (
                      <Link key={to} to={to}>
                        {text}
                      </Link>
                    ))}
                    {["admin", "staff"].includes(user.role) && (
                      <Link to="/admin/dashboard">Restaurant workspace</Link>
                    )}
                    <button onClick={logout}>Sign out</button>
                  </>
                ) : (
                  <>
                    <Link to="/login">Sign in</Link>
                    <Link to="/register">Create an account</Link>
                    <Link to="/account/favourites">Saved favourites</Link>
                  </>
                )}
              </div>
            </details>
            <Link
              className="cart-link"
              to="/cart"
              aria-label={`Your bag, ${count} items`}
            >
              <Icon name="bag" />
              <span className="count">{count}</span>
            </Link>
            <Link className="button small header-order" to="/menu">
              Order now <Icon name="arrow" size={17} />
            </Link>
            <button
              className="mobile-toggle icon-button"
              aria-label="Toggle navigation"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              <Icon name={open ? "close" : "menu"} />
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
