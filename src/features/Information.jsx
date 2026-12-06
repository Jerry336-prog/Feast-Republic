import { useState } from "react";
import { Link } from "react-router-dom";
import { FAQList } from "./Discovery";
import { useSettings } from "../services/data";
import { isDemo, request, errorMessage } from "../services/api";
import {
  Field,
  FormMessage,
  PageHeading,
  DemoNotice,
  Empty,
} from "../components/UI";
import Icon from "../components/Icon";
export function FAQ() {
  return (
    <section className="container section narrow-page">
      <PageHeading
        eyebrow="A FEW THINGS TO KNOW"
        title={
          <>
            Before your <em>first bite.</em>
          </>
        }
        description="The little details that make ordering easier."
      />
      <FAQList />
      <div className="help-strip">
        <h3>Still have a question?</h3>
        <Link className="text-link" to="/contact">
          We’re here to help
          <Icon name="arrow" />
        </Link>
      </div>
    </section>
  );
}
export function Contact() {
  const settings = useSettings();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function send(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (isDemo) {
      setMessage(
        "Your message passes the preview check. It has not been sent; messaging will be connected with Django.",
      );
      return;
    }
    setBusy(true);
    try {
      await request("contact/", {
        method: "POST",
        body: Object.fromEntries(new FormData(event.currentTarget)),
      });
      setMessage("Your message has been received. Thank you for reaching out.");
      event.target.reset();
    } catch (issue) {
      setError(errorMessage(issue));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="container section">
      <PageHeading
        eyebrow="THERE’S ALWAYS A SEAT FOR YOU"
        title={
          <>
            Let’s <em>talk food.</em>
          </>
        }
        description="A question, a little feedback, or help with your feast?"
      />
      <div className="contact-layout">
        <div className="contact-details">
          <div>
            <Icon name="mail" />
            <h3>Drop us a line</h3>
            {settings.data?.email ? (
              <a href={`mailto:${settings.data.email}`}>
                {settings.data.email}
              </a>
            ) : (
              <p>Contact email will be published before launch.</p>
            )}
          </div>
          <div>
            <Icon name="phone" />
            <h3>Give us a call</h3>
            {settings.data?.phone ? (
              <a href={`tel:${settings.data.phone}`}>{settings.data.phone}</a>
            ) : (
              <p>Restaurant phone number to be confirmed.</p>
            )}
          </div>
          <div>
            <Icon name="clock" />
            <h3>Kitchen hours</h3>
            <p>
              {settings.data?.openingTime || "09:00"} –{" "}
              {settings.data?.closingTime || "21:00"}
            </p>
            <small>Preview schedule · final hours to be confirmed.</small>
          </div>
          <div>
            <Icon name="pin" />
            <h3>Find your delivery zone</h3>
            <p>Available zones and fees appear at checkout.</p>
            <Link to="/checkout" className="text-link">
              Go to checkout
              <Icon name="arrow" size={16} />
            </Link>
          </div>
        </div>
        <form className="panel stack-form" onSubmit={send}>
          <h2>A little hello.</h2>
          <DemoNotice>Preview form · messages are not sent yet.</DemoNotice>
          <div className="form-grid">
            <Field label="Your name" name="name" required />
            <Field label="Email address" name="email" type="email" required />
            <Field full label="Subject">
              <select name="subject" required>
                <option>Order help</option>
                <option>Menu question</option>
                <option>Feedback</option>
                <option>Something else</option>
              </select>
            </Field>
            <Field full label="Your message">
              <textarea
                name="message"
                required
                minLength={10}
                maxLength={2000}
                rows={5}
                placeholder="Tell us a little more…"
              />
            </Field>
          </div>
          <FormMessage error message={error} />
          <FormMessage message={message} />
          <button className="button" disabled={busy}>
            {busy ? "Sending…" : isDemo ? "Preview message" : "Send message"}
            <Icon name="arrow" />
          </button>
        </form>
      </div>
    </section>
  );
}
const privacy = [
  [
    "What this page covers",
    "Feast Republic uses contact, delivery and order information to fulfil food orders, support customers and maintain transaction records. This is draft project content and must be reviewed before public launch.",
  ],
  [
    "Information provided when ordering",
    "Checkout collects your name, email address, phone number, delivery address, delivery zone and delivery instructions. Registered accounts may also store delivery addresses, favourites and order history.",
  ],
  [
    "Payment information",
    "Payments will be processed using Paystack hosted checkout. Feast Republic does not ask you to enter card details directly into its own forms. Payment status and transaction references are verified through the backend.",
  ],
  [
    "Browser storage and preview mode",
    "The current preview stores your bag, favourites and sample restaurant data locally. Account profile details and delivery addresses in preview mode remain in session memory and are cleared when you sign out or reload.",
  ],
  [
    "Who receives information",
    "Production services may include the restaurant team, delivery personnel, payment provider, database hosting, image hosting and transactional email providers where needed to fulfil your order. Final provider and retention details must be confirmed before launch.",
  ],
  [
    "Your choices",
    "You may order as a guest. You can remove locally saved bag items and favourites using the interface. Contact the restaurant through the contact page for questions about account information and data rights once the service launches.",
  ],
  [
    "Contact and retention",
    "The restaurant’s verified contact details, data retention periods, applicable rights procedures and privacy contact must be completed and reviewed before launch.",
  ],
];
const terms = [
  [
    "About Feast Republic",
    "Feast Republic is a single-restaurant Nigerian food ordering concept. These terms are draft academic project content and require business and legal review before public operation.",
  ],
  [
    "Orders and availability",
    "Meals, portion options, prices and delivery availability are checked by the backend before an order is created. An unavailable item or an unsupported delivery zone cannot be ordered.",
  ],
  [
    "Online payments",
    "Online payment is required before preparation. Payment on delivery is not offered. A payment redirect is not confirmation: the server must independently verify a successful transaction.",
  ],
  [
    "Delivery",
    "Delivery fees depend on the selected zone. Order tracking shows status updates rather than live GPS. Estimated delivery times must be confirmed by the restaurant and are not guaranteed in this preview.",
  ],
  [
    "Cancellations and refunds",
    "Contact the restaurant promptly if an order needs attention. Customers cannot directly cancel orders already in preparation. Rejected paid orders must enter a refund workflow. Final refund timeframes and policy must be confirmed before launch.",
  ],
  [
    "Meal information and allergies",
    "Food photographs are illustrative and servings may vary. Check meal information and speak to the restaurant before ordering if you have food allergies or dietary requirements.",
  ],
  [
    "Accounts and acceptable use",
    "Provide accurate information and keep your account credentials private. Do not misuse payment or tracking links or attempt to access another customer’s information.",
  ],
  [
    "Preview environment",
    "Demo actions do not place real restaurant orders, transfer funds or authenticate real users. Sample prices, business details, promotions and reviews are for evaluation.",
  ],
];
export function Legal({ type }) {
  const isPrivacy = type === "privacy";
  return (
    <section className="container section legal-page">
      <PageHeading
        eyebrow="THE DETAILS MATTER"
        title={isPrivacy ? "Privacy information" : "Terms & conditions"}
        description="Draft project policy · review required before commercial launch."
      />
      <div className="legal-layout">
        <nav aria-label="Policy sections">
          {(isPrivacy ? privacy : terms).map(([title], index) => (
            <a
              key={title}
              href={`#section-${index}`}
              onClick={(event) => {
                event.preventDefault();
                document
                  .getElementById(`section-${index}`)
                  .scrollIntoView({ behavior: "smooth" });
              }}
            >
              {title}
            </a>
          ))}
        </nav>
        <div>
          {(isPrivacy ? privacy : terms).map(([title, body], index) => (
            <section id={`section-${index}`} key={title}>
              <span className="eyebrow">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h2>{title}</h2>
              <p>{body}</p>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
export function NotFound() {
  return (
    <section className="container section">
      <Empty
        headingLevel={1}
        title="Lost your appetite?"
        description="We couldn’t find that page. There’s still something delicious waiting."
        icon="search"
      />
    </section>
  );
}
