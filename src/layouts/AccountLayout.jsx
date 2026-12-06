import { NavLink, Outlet } from "react-router-dom";
import { DemoNotice } from "../components/UI";
export default function AccountLayout() {
  return (
    <section className="container section">
      <div className="account-heading">
        <span className="eyebrow">YOUR CORNER OF THE REPUBLIC</span>
        <h1>
          Welcome to <em>your table.</em>
        </h1>
      </div>
      <nav className="account-nav" aria-label="Account navigation">
        {[
          ["orders", "My orders"],
          ["addresses", "Addresses"],
          ["profile", "Profile & password"],
          ["favourites", "Favourites"],
        ].map(([path, title]) => (
          <NavLink to={`/account/${path}`} key={path}>
            {title}
          </NavLink>
        ))}
      </nav>
      <DemoNotice>
        Demo account · profile and addresses stay in this browser session only.
      </DemoNotice>
      <Outlet />
    </section>
  );
}
