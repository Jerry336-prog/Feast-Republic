import Icon from "./Icon";
import { Link } from "react-router-dom";
import { Brand } from "./Header";
export default function Footer() {
  return (
    <footer>
      <div className="container footer-top">
        <div>
          <Brand />
          <p>
            Good food. Great company.
            <br />
            One republic.
          </p>
        </div>
        <div>
          <span className="eyebrow">PULL UP A CHAIR</span>
          <Link to="/menu">Explore our menu</Link>
          <Link to="/offers">Special offers</Link>
          <Link to="/about">Our story</Link>
          <Link to="/track-order">Track an order</Link>
        </div>
        <div>
          <span className="eyebrow">HERE TO HELP</span>
          <Link to="/contact">Contact us</Link>
          <Link to="/faq">Frequently asked questions</Link>
          <Link to="/account/orders">My orders</Link>
          <Link to="/admin/login">Restaurant workspace</Link>
        </div>
        <div className="footer-message">
          Come hungry.
          <br />
          <em>Leave happy.</em>
          <span>
            <Icon name="diagonal" size="1em" />
          </span>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Feast Republic</span>
        <div>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
        </div>
      </div>
    </footer>
  );
}
