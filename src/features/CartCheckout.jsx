import { useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCartStore } from "../stores/cartStore";
import { useSession } from "../stores/sessionStore";
import { useCatalog, useCollection, useSettings } from "../services/data";
import { isDemo, request, requestList, errorMessage } from "../services/api";
import { money } from "../data/menu";
import {
  calculateDiscount,
  unitPrice,
  validateSelections,
} from "../utils/commerce";
import {
  PageHeading,
  Empty,
  Field,
  FormMessage,
  DemoNotice,
} from "../components/UI";
import { MealImage } from "../components/FoodCard";
import Icon from "../components/Icon";
function useBag() {
  const store = useCartStore();
  const menu = useCatalog();
  const groups = useCollection("optionGroups");
  const lines = store.lines.map((line) => {
    const item = menu.data?.find((item) => item.id === line.menuId);
    return {
      ...line,
      current: item,
      price: item
        ? unitPrice(item, line.selections, groups.data || [])
        : line.price,
      issue:
        !item || !item.available || !item.published
          ? "This meal is currently unavailable."
          : validateSelections(item, line.selections, groups.data || []),
    };
  });
  return {
    ...store,
    lines,
    subtotal: lines.reduce((sum, line) => sum + line.price * line.quantity, 0),
    loading: menu.isPending || groups.isPending,
    error: menu.error || groups.error,
  };
}
export function Summary({ bag, discount = 0, fee = null, children }) {
  return (
    <aside className="summary">
      <span className="eyebrow">THE DELICIOUS DETAILS</span>
      <h2>Your feast, summed up.</h2>
      <div>
        <span>Food subtotal</span>
        <strong>{money(bag.subtotal)}</strong>
      </div>
      {discount > 0 && (
        <div className="discount">
          <span>Promotion</span>
          <strong>− {money(discount)}</strong>
        </div>
      )}
      <div>
        <span>Delivery</span>
        <strong>{fee === null ? "Choose delivery area" : money(fee)}</strong>
      </div>
      <div className="total">
        <strong>{fee === null ? "Food total" : "Total"}</strong>
        <strong>{money(bag.subtotal - discount + (fee || 0))}</strong>
      </div>
      {children}
      <p>
        <Icon name="shield" size={13} /> Secure online payment. Final prices are
        verified by the restaurant.
      </p>
    </aside>
  );
}
export function Cart() {
  const bag = useBag();
  const promotions = useCollection("promotions");
  const [code, setCode] = useState(bag.promotionCode);
  const [message, setMessage] = useState("");
  const active = promotions.data?.find(
    (item) => item.code === bag.promotionCode,
  );
  const discount = calculateDiscount(active, bag.subtotal);
  function apply(event) {
    event.preventDefault();
    const normalized = code.trim().toUpperCase();
    const promotion = promotions.data?.find((item) => item.code === normalized);
    if (!calculateDiscount(promotion, bag.subtotal)) {
      setMessage(
        "That code is invalid, expired, or does not apply to this bag.",
      );
      bag.setPromotionCode("");
      return;
    }
    bag.setPromotionCode(normalized);
    setMessage("A little extra joy applied to your bag.");
  }
  return (
    <section className="container section">
      <PageHeading
        eyebrow="GOOD THINGS IN THE BAG"
        title={
          <>
            Your <em>feast.</em>
          </>
        }
      />
      {!bag.lines.length ? (
        <Empty
          title="A little empty. A lot of possibilities."
          description="Your next favourite meal is waiting."
        />
      ) : (
        <div className="order-layout">
          <div className="cart-items">
            {bag.lines.map((line) => (
              <article className="cart-item" key={line.id}>
                <div className="cart-image">
                  <MealImage item={line.current || line} />
                </div>
                <div>
                  <h3>
                    <Link to={`/menu/${line.current?.slug || line.menuId}`}>
                      {line.name}
                    </Link>
                  </h3>
                  <p>{line.optionsLabel || "Your favourite, just as it is."}</p>
                  {line.notes && <p>Note: {line.notes}</p>}
                  {line.issue && <p className="error-text">{line.issue}</p>}
                  <div className="quantity">
                    <button
                      aria-label={`Decrease ${line.name}`}
                      disabled={line.quantity === 1}
                      onClick={() =>
                        bag.setQuantity(line.id, line.quantity - 1)
                      }
                    >
                      <Icon name="minus" size={15} />
                    </button>
                    <span>{line.quantity}</span>
                    <button
                      aria-label={`Increase ${line.name}`}
                      disabled={line.quantity >= 50}
                      onClick={() =>
                        bag.setQuantity(line.id, line.quantity + 1)
                      }
                    >
                      <Icon name="plus" size={15} />
                    </button>
                  </div>
                  <div className="inline-actions">
                    <Link
                      to={`/menu/${line.current?.slug || line.menuId}?edit=${line.id}`}
                    >
                      Edit meal
                    </Link>
                    <button onClick={() => bag.remove(line.id)}>Remove</button>
                  </div>
                </div>
                <strong>{money(line.price * line.quantity)}</strong>
              </article>
            ))}
            <Link to="/menu" className="text-link">
              <Icon name="back" />
              Add something else
            </Link>
          </div>
          <Summary bag={bag} discount={discount}>
            <form onSubmit={apply} className="promo-form">
              <label htmlFor="promo-code">Have a promo code?</label>
              <div>
                <input
                  id="promo-code"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder="Enter code"
                />
                <button
                  className="button outline"
                  disabled={promotions.isPending}
                >
                  Apply
                </button>
              </div>
              <FormMessage message={message} error={!discount} />
              {bag.promotionCode && (
                <button
                  type="button"
                  className="text-button"
                  onClick={() => {
                    bag.setPromotionCode("");
                    setCode("");
                    setMessage("");
                  }}
                >
                  Remove {bag.promotionCode}
                </button>
              )}
            </form>
            <Link to="/checkout" className="button">
              Continue to checkout
              <Icon name="arrow" />
            </Link>
          </Summary>
        </div>
      )}
    </section>
  );
}
export function Checkout() {
  const checkoutKey = useRef(crypto.randomUUID());
  const bag = useBag();
  const navigate = useNavigate();
  const zones = useCollection("zones");
  const promotions = useCollection("promotions");
  const settings = useSettings();
  const session = useSession();
  const addressQuery = useQuery({
    queryKey: ["addresses", session.user?.id],
    enabled: !isDemo && !!session.user,
    queryFn: () => requestList("addresses/"),
  });
  const addresses = isDemo ? session.addresses : addressQuery.data || [];
  const [zoneId, setZoneId] = useState("");
  const [savedId, setSavedId] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const zone = zones.data?.find((item) => item.id === zoneId && item.active);
  const discount = calculateDiscount(
    promotions.data?.find((item) => item.code === bag.promotionCode),
    bag.subtotal,
  );
  const saved = addresses.find((item) => item.id === savedId);
  async function submit(event) {
    event.preventDefault();
    setError("");
    if (bag.loading || bag.error || !zone) {
      setError("Please wait for menu data and choose your delivery area.");
      return;
    }
    if (bag.lines.some((line) => line.issue)) {
      setError("Please review unavailable meals or options in your bag.");
      return;
    }
    if (settings.data?.orderingEnabled === false) {
      setError("Ordering is currently paused. Please come back later.");
      return;
    }
    const form = Object.fromEntries(new FormData(event.currentTarget));
    if (!form.name.trim() || !form.address.trim()) {
      setError("Enter your name and a complete delivery address.");
      return;
    }
    setBusy(true);
    try {
      const details = {
        ...form,
        idempotencyKey: checkoutKey.current,
        zoneId,
        zone: zone.name,
        deliveryFee: zone.fee,
        discount,
        promotionCode: bag.promotionCode,
        items: bag.lines.map(
          ({
            id,
            menuId,
            name,
            selections,
            quantity,
            notes,
            price,
            optionsLabel,
          }) => ({
            id,
            menuId,
            name,
            selections,
            quantity,
            notes,
            price,
            optionsLabel,
          }),
        ),
        subtotal: bag.subtotal,
        total: bag.subtotal - discount + zone.fee,
      };
      if (isDemo) {
        session.setCheckout(details);
        navigate("/payment/processing");
        return;
      }
      await request("checkout/validate/", { method: "POST", body: details });
      const order = await request("orders/", { method: "POST", body: details });
      session.setCheckout({ ...details, ...order, orderId: order.id });
      navigate("/payment/processing");
    } catch (issue) {
      setError(errorMessage(issue));
    } finally {
      setBusy(false);
    }
  }
  if (!bag.lines.length)
    return (
      <section className="container section">
        <Empty
          headingLevel={1}
          title="Your bag is waiting for something delicious."
        />
      </section>
    );
  return (
    <section className="container section">
      <PageHeading
        eyebrow="ONE STEP CLOSER"
        title={
          <>
            Make it <em>yours.</em>
          </>
        }
        description="A few details, then your feast is on its way."
      />
      <DemoNotice>
        Checkout preview · no details are sent to a restaurant and no payment is
        taken.
      </DemoNotice>
      <div className="order-layout">
        <form id="checkout-form" onSubmit={submit} className="checkout-form">
          <div className="checkout-intro">
            <Icon name="user" />
            <div>
              <h3>
                {session.user
                  ? "Welcome back to the table."
                  : "Checkout as a guest"}
              </h3>
              {!session.user && (
                <p>
                  No account needed.{" "}
                  <Link to="/login?next=/checkout">Sign in</Link> for saved
                  addresses.
                </p>
              )}
            </div>
          </div>
          {session.user && addresses.length > 0 && (
            <label className="field-label">
              Saved address
              <select
                value={savedId}
                onChange={(event) => {
                  setSavedId(event.target.value);
                  const selected = addresses.find(
                    (item) => item.id === event.target.value,
                  );
                  if (selected) setZoneId(selected.zoneId);
                }}
              >
                <option value="">Use a new address</option>
                {addresses.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label} · {item.address}
                  </option>
                ))}
              </select>
            </label>
          )}
          <h2>Delivery details</h2>
          <div className="form-grid" key={savedId}>
            <Field
              label="Full name"
              name="name"
              autoComplete="name"
              required
              defaultValue={saved?.name || session.user?.name || ""}
            />
            <Field
              label="Phone number"
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              pattern={"[0-9()+\\- ]{7,20}"}
              defaultValue={saved?.phone || ""}
            />
            <Field
              full
              label="Email address"
              name="email"
              type="email"
              autoComplete="email"
              required
              defaultValue={session.user?.email || ""}
            />
            <Field
              full
              label="Delivery address"
              name="address"
              autoComplete="street-address"
              required
              defaultValue={saved?.address || ""}
            />
            <Field full label="Delivery area & fee">
              <select
                value={zoneId}
                onChange={(event) => setZoneId(event.target.value)}
                required
              >
                <option value="">Choose your delivery area</option>
                {zones.data
                  ?.filter((item) => item.active)
                  .map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} · {money(item.fee)}
                    </option>
                  ))}
              </select>
            </Field>
            <Field full label="Delivery instructions (optional)">
              <textarea
                name="instructions"
                maxLength={500}
                rows={3}
                placeholder="A landmark or a little help finding you"
              />
            </Field>
          </div>
          <p className="subtle">
            Each delivery area groups addresses with the same delivery fee.
            Choose the area the restaurant has confirmed for your address. Not
            sure which one applies?{" "}
            <Link to="/contact">Contact us to confirm</Link> before paying.
          </p>
          <FormMessage
            error
            message={error || zones.error?.message || settings.error?.message}
          />
          <label className="checkbox-label">
            <input type="checkbox" required />I have read the{" "}
            <Link to="/terms">terms</Link> and{" "}
            <Link to="/privacy">privacy information</Link>.
          </label>
        </form>
        <Summary bag={bag} discount={discount} fee={zone?.fee ?? null}>
          <div className="summary-meals">
            {bag.lines.map((line) => (
              <p key={line.id}>
                {line.quantity} × {line.name}
              </p>
            ))}
          </div>
          <button
            form="checkout-form"
            className="button"
            disabled={busy || bag.loading || zones.isPending}
          >
            {busy
              ? "Checking your feast…"
              : isDemo
                ? "Preview online payment"
                : "Continue to secure payment"}
            <Icon name="arrow" />
          </button>
          <Link className="text-link" to="/cart">
            Back to your bag
          </Link>
        </Summary>
      </div>
    </section>
  );
}
