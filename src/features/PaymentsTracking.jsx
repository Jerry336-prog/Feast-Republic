import { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession, useUI } from "../stores/sessionStore";
import { useCartStore } from "../stores/cartStore";
import { useDemoStore } from "../stores/demoStore";
import {
  isDemo,
  request,
  requestList,
  errorMessage,
  apiBase,
} from "../services/api";
import { money } from "../data/menu";
import {
  PageHeading,
  Empty,
  DataState,
  Status,
  FormMessage,
  DemoNotice,
} from "../components/UI";
import Icon from "../components/Icon";
const stages = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "READY",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];
const stageNames = [
  "Order placed and paid",
  "Order confirmed",
  "Preparing your feast",
  "Ready for dispatch",
  "Out for delivery",
  "Delivered",
];
export function Timeline({ order }) {
  const index = stages.indexOf(order.status);
  return (
    <div className="timeline">
      {["CANCELLED", "REJECTED"].includes(order.status) ? (
        <div className="notice">
          <Icon name="alert" />
          <div>
            <h3>Order {order.status.toLowerCase()}</h3>
            <p>
              {order.paymentStatus === "REFUND_PENDING"
                ? "Your refund is under review."
                : "Please contact the restaurant for assistance."}
            </p>
          </div>
        </div>
      ) : (
        stages.map((status, step) => (
          <div className={step <= index ? "done" : ""} key={status}>
            <span>
              {step <= index ? <Icon name="check" size={16} /> : step + 1}
            </span>
            <div>
              <h3>{stageNames[step]}</h3>
              <p>
                {order.history?.find((item) => item.status === status)?.at
                  ? new Date(
                      order.history.find((item) => item.status === status).at,
                    ).toLocaleString("en-NG")
                  : step <= index
                    ? "Completed"
                    : "Up next"}
              </p>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
export function PaymentPage() {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const session = useSession();
  const setLastOrder = useSession((state) => state.setLastOrder);
  const navigate = useNavigate();
  const client = useQueryClient();
  const clear = useCartStore((state) => state.clear);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const reference = params.get("reference") || params.get("trxref");
  const [retryOrder, setRetryOrder] = useState(null);
  const verificationQuery = useQuery({
    queryKey: ["payment-verification", reference],
    enabled: !isDemo && !!reference,
    retry: false,
    queryFn: async () => {
      const data = await request("payments/verify/", {
        method: "POST",
        body: { reference },
      });
      if (
        (data.paymentStatus !== "PAID" && data.payment_status !== "PAID") ||
        !data.order
      ) {
        if (data.order?.status === "AWAITING_PAYMENT")
          setRetryOrder(data.order);
        throw new Error(
          "Payment has not been confirmed. Please retry verification.",
        );
      }
      return data.order;
    },
  });
  const verification = verificationQuery.isError
    ? "failed"
    : verificationQuery.data
      ? "verified"
      : "idle";
  useEffect(() => {
    if (!verificationQuery.data) return;
    setLastOrder(verificationQuery.data);
    clear();
    navigate("/order/confirmation", { replace: true });
  }, [verificationQuery.data, setLastOrder, clear, navigate]);
  async function initialize() {
    setBusy(true);
    setError("");
    try {
      const data = await request("payments/initialize/", {
        method: "POST",
        body: { order_id: retryOrder?.id || session.checkout?.orderId },
      });
      const url = new URL(data.authorization_url);
      if (
        url.protocol !== "https:" ||
        !(
          url.hostname === "checkout.paystack.com" ||
          url.hostname.endsWith(".paystack.com")
        )
      )
        throw new Error(
          "Payment provider returned an unexpected checkout URL.",
        );
      window.location.assign(url.href);
    } catch (issue) {
      setError(errorMessage(issue));
    } finally {
      setBusy(false);
    }
  }
  function demoResult(success) {
    if (!success) {
      navigate("/payment/failed");
      return;
    }
    const details = session.checkout;
    const id = `DEMO-${Date.now().toString().slice(-6)}`;
    const order = {
      ...details,
      id,
      number: `FR-${id}`,
      token: `sample-${id}`,
      customerId: session.user?.id || null,
      status: "PENDING",
      paymentStatus: "PAID",
      created: new Date().toISOString(),
      history: [{ status: "PENDING", at: new Date().toISOString() }],
      demo: true,
    };
    session.setLastOrder(order);
    const safeOrder = {
      ...order,
      name: "Demo Customer",
      email: "customer@example.com",
      phone: "08000000000",
      address: "Example address · demonstration only",
      instructions: "",
      items: order.items.map((item) => ({ ...item, notes: "" })),
    };
    useDemoStore.getState().save("orders", safeOrder);
    client.invalidateQueries();
    clear();
    navigate("/payment/success");
  }
  if (reference && !isDemo)
    return (
      <section className="container section payment-page">
        <div className="payment-symbol">
          <Icon
            name={verification === "failed" ? "alert" : "refresh"}
            size={36}
          />
        </div>
        <h1>
          {verification === "failed"
            ? "Verification needs another look"
            : "Verifying your payment"}
        </h1>
        <p>Payment is confirmed securely before your order is prepared.</p>
        <FormMessage
          error
          message={
            verificationQuery.error
              ? errorMessage(verificationQuery.error)
              : error
          }
        />
        {verification === "failed" && (
          <div className="payment-controls">
            <button
              className="button"
              onClick={() => verificationQuery.refetch()}
            >
              Retry verification
            </button>
            {retryOrder && (
              <button
                className="button outline"
                disabled={busy}
                onClick={initialize}
              >
                {busy
                  ? "Opening secure checkout…"
                  : "Retry payment for this order"}
              </button>
            )}
          </div>
        )}
      </section>
    );
  const success = pathname === "/payment/success";
  const failed = pathname === "/payment/failed";
  if (success) {
    if (!session.lastOrder)
      return (
        <section className="container section">
          <Empty
            headingLevel={1}
            title="No verified order to show"
            description="Start with your bag or use your tracking link."
          />
        </section>
      );
    return (
      <section className="container section payment-page">
        <DemoNotice>
          Simulated payment success · no money has been charged.
        </DemoNotice>
        <div className="payment-symbol">
          <Icon name="check" size={38} />
        </div>
        <span className="eyebrow">A LITTLE HAPPINESS IS ON THE WAY</span>
        <h1>
          Your feast is <em>confirmed.</em>
        </h1>
        <p>
          {isDemo
            ? "You’ve completed the demo payment flow."
            : "Your payment has been verified."}
        </p>
        <Link className="button" to="/order/confirmation">
          View order confirmation
          <Icon name="arrow" />
        </Link>
      </section>
    );
  }
  if (!session.checkout)
    return (
      <section className="container section">
        <Empty
          headingLevel={1}
          title="Let’s start with your bag"
          description="No payment session is active."
          action="/cart"
          actionText="View your bag"
        />
      </section>
    );
  return (
    <section className="container section payment-page">
      <DemoNotice>
        Payment simulator · these controls demonstrate payment states without
        processing a real payment.
      </DemoNotice>
      <div className={`payment-symbol ${failed ? "failed" : ""}`}>
        <Icon name={failed ? "alert" : "shield"} size={38} />
      </div>
      <span className="eyebrow">
        {failed ? "LET’S TRY THAT AGAIN" : "THE LAST LITTLE STEP"}
      </span>
      <h1>
        {failed ? (
          <>
            Your feast can <em>wait a moment.</em>
          </>
        ) : (
          <>
            One payment.
            <br />
            <em>A whole lot of flavour.</em>
          </>
        )}
      </h1>
      <p>
        {failed
          ? "The sample payment was unsuccessful. You can retry the same checkout."
          : "Review your total before continuing to online payment."}
      </p>
      <strong className="payment-total">{money(session.checkout.total)}</strong>
      <FormMessage error message={error} />
      {isDemo ? (
        <div className="payment-controls">
          <button className="button" onClick={() => demoResult(true)}>
            {failed ? "Retry demo payment" : "Simulate successful payment"}
            <Icon name="arrow" />
          </button>
          {!failed && (
            <button
              className="button outline"
              onClick={() => demoResult(false)}
            >
              Simulate failed payment
            </button>
          )}
        </div>
      ) : (
        <button className="button" disabled={busy} onClick={initialize}>
          {busy
            ? "Opening secure checkout…"
            : failed
              ? "Retry payment"
              : "Pay securely online"}
        </button>
      )}
      <Link className="text-link" to="/checkout">
        Back to checkout
      </Link>
    </section>
  );
}
export function OrderSummary({ order }) {
  const notify = useUI((state) => state.notify);
  async function receipt() {
    if (isDemo) {
      notify("PDF receipts become available after a real payment is verified.");
      return;
    }
    try {
      const response = await fetch(`${apiBase}/receipts/${order.id}/`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Receipt is not available.");
      const url = URL.createObjectURL(await response.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = `${order.number}.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (issue) {
      notify(errorMessage(issue));
    }
  }
  return (
    <div className="order-summary-card">
      <div className="heading-row">
        <div>
          <span className="eyebrow">
            {order.demo || isDemo ? "SAMPLE ORDER" : "YOUR ORDER"}
          </span>
          <h2>{order.number}</h2>
        </div>
        <Status value={order.status} />
      </div>
      <div className="receipt-items">
        {order.items.map((item, index) => (
          <div key={item.id || index}>
            <div>
              <strong>
                {item.quantity} × {item.name}
              </strong>
              <p>{item.optionsLabel}</p>
              {item.notes && <p>{item.notes}</p>}
            </div>
            <strong>{money(item.price * item.quantity)}</strong>
          </div>
        ))}
      </div>
      <div className="receipt-totals">
        <p>
          <span>Food</span>
          <strong>
            {money(
              order.subtotal ??
                order.items.reduce(
                  (sum, item) => sum + item.price * item.quantity,
                  0,
                ),
            )}
          </strong>
        </p>
        <p>
          <span>Delivery</span>
          <strong>{money(order.deliveryFee)}</strong>
        </p>
        {order.discount > 0 && (
          <p>
            <span>Discount</span>
            <strong>− {money(order.discount)}</strong>
          </p>
        )}
        <p>
          <strong>Total</strong>
          <strong>{money(order.total)}</strong>
        </p>
      </div>
      <TrackingAccess token={order.token} />
      <div className="order-delivery">
        <h3>Delivering to</h3>
        <p>{order.name}</p>
        <p>{order.address}</p>
        <p>{order.zone}</p>
        {order.instructions && <p>Note: {order.instructions}</p>}
      </div>
      <div className="inline-actions">
        <Status value={order.paymentStatus} />
        {order.paymentStatus === "PAID" && (
          <button className="text-link" onClick={receipt}>
            <Icon name="download" size={16} />
            Download receipt
          </button>
        )}
      </div>
    </div>
  );
}
export function Confirmation() {
  const order = useSession((state) => state.lastOrder);
  return (
    <section className="container section">
      <PageHeading
        eyebrow="THANK YOU FOR GATHERING WITH US"
        title={
          <>
            Good food is <em>on the way.</em>
          </>
        }
        description="Your order details, all in one place."
      />
      <DemoNotice />
      {order ? (
        <div className="order-layout">
          <OrderSummary order={order} />
          <aside className="summary">
            <Icon name="truck" size={32} />
            <h2>Follow your feast.</h2>
            <p>Watch your order move from the kitchen to your table.</p>
            <Link className="button" to={`/track-order/${order.token}`}>
              Track this order
              <Icon name="arrow" />
            </Link>
            <Link className="text-link" to="/menu">
              Keep exploring
            </Link>
          </aside>
        </div>
      ) : (
        <Empty
          title="No order confirmation is available"
          description="Complete checkout or sign in to view previous orders."
          action="/account/orders"
          actionText="View order history"
        />
      )}
    </section>
  );
}
export function TrackingAccess({ token }) {
  const notify = useUI((state) => state.notify);
  const [manual, setManual] = useState(false);
  const link = `${window.location.origin}/track-order/${encodeURIComponent(token)}`;
  async function copy(value) {
    try {
      await navigator.clipboard.writeText(value);
      notify("Tracking details copied.");
    } catch {
      setManual(true);
    }
  }
  return (
    <div className="tracking-access">
      <h3>Your tracking link</h3>
      <p>
        Keep this private link to follow this order, including after delivery.
      </p>
      <div className="inline-actions">
        <Link
          className="text-link"
          to={`/track-order/${encodeURIComponent(token)}`}
        >
          Open order tracking
        </Link>
        <button className="text-link" onClick={() => copy(link)}>
          Copy tracking link
        </button>
        <button className="text-link" onClick={() => copy(token)}>
          Copy token
        </button>
      </div>
      {manual && (
        <label>
          Copy your tracking link
          <input
            readOnly
            value={link}
            onFocus={(event) => event.target.select()}
          />
        </label>
      )}
    </div>
  );
}
function isActiveOrder(order) {
  return !["DELIVERED", "CANCELLED", "REJECTED"].includes(order.status);
}
export function Track() {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const user = useSession((state) => state.user);
  const lastOrder = useSession((state) => state.lastOrder);
  const demoOrders = useDemoStore((state) => state.database.orders);
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);
  const activeQuery = useQuery({
    queryKey: ["active-orders", user?.id || "guest"],
    enabled: !isDemo,
    queryFn: ({ signal }) => requestList("orders/active/", { signal }),
    refetchInterval: 20000,
    staleTime: 0,
  });
  const orders = isDemo
    ? demoOrders.filter(
        (order) =>
          isActiveOrder(order) &&
          ((user && order.customerId === user.id) ||
            order.token === lastOrder?.token),
      )
    : activeQuery.data || [];
  const suggestions = orders.filter((order) =>
    `${order.number} ${order.token}`
      .toLowerCase()
      .includes(value.toLowerCase().trim()),
  );
  function choose(order) {
    navigate(`/track-order/${encodeURIComponent(order.token)}`);
  }
  function submit(event) {
    event.preventDefault();
    let token = value.trim();
    try {
      if (token.startsWith("http"))
        token = new URL(token).pathname.split("/").filter(Boolean).pop();
    } catch {
      setError("Enter a valid tracking link or token.");
      return;
    }
    if (!/^[a-zA-Z0-9_-]{6,200}$/.test(token)) {
      setError("Enter the complete tracking token from your confirmation.");
      return;
    }
    navigate(`/track-order/${encodeURIComponent(token)}`);
  }
  return (
    <section className="container section track-page">
      <PageHeading
        eyebrow="FROM OUR KITCHEN TO YOUR TABLE"
        title={
          <>
            Follow your <em>feast.</em>
          </>
        }
        description="A little anticipation. A delicious destination."
      />
      <DemoNotice />
      <div className="track-card">
        <Icon name="truck" size={36} />
        <h2>Where’s my order?</h2>
        <p>
          Select an order still in progress, or paste a tracking link for any
          previous order. Copy your link from the order confirmation or My
          orders.
        </p>
        {!user && (
          <p className="subtle">
            Guest orders appear in the browser used at checkout.{" "}
            <Link to="/login">Sign in</Link> to see your account orders.
          </p>
        )}
        <form className="track-form" onSubmit={submit}>
          <label htmlFor="tracking-token">Your orders or tracking link</label>
          <div
            className="tracking-picker"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget))
                setOpen(false);
            }}
          >
            <input
              id="tracking-token"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={open}
              aria-controls="active-order-options"
              aria-activedescendant={
                open && suggestions[highlighted]
                  ? `active-order-${highlighted}`
                  : undefined
              }
              autoComplete="off"
              onFocus={() => setOpen(true)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setOpen(false);
                  setHighlighted(-1);
                }
                if (["ArrowDown", "ArrowUp"].includes(event.key)) {
                  event.preventDefault();
                  setOpen(true);
                  setHighlighted((index) => {
                    if (!suggestions.length) return -1;
                    if (index < 0)
                      return event.key === "ArrowDown"
                        ? 0
                        : suggestions.length - 1;
                    return (
                      (index +
                        (event.key === "ArrowDown" ? 1 : -1) +
                        suggestions.length) %
                      suggestions.length
                    );
                  });
                }
                if (event.key === "Enter" && open && suggestions[highlighted]) {
                  event.preventDefault();
                  choose(suggestions[highlighted]);
                }
              }}
              required
              value={value}
              onChange={(event) => {
                setValue(event.target.value);
                setOpen(true);
                setHighlighted(-1);
              }}
              placeholder="Select an order or paste your link"
            />
            {open && (
              <div className="active-order-menu">
                <div
                  id="active-order-options"
                  role="listbox"
                  aria-label="Orders in progress"
                >
                  {suggestions.map((order, index) => (
                    <button
                      type="button"
                      role="option"
                      id={`active-order-${index}`}
                      aria-selected={highlighted === index}
                      key={order.id}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => choose(order)}
                    >
                      <strong>{order.number}</strong>
                      <span>
                        {order.status.replaceAll("_", " ").toLowerCase()} ·{" "}
                        {money(order.total)}
                      </span>
                      <small>
                        {new Date(order.created).toLocaleDateString("en-NG")}
                      </small>
                    </button>
                  ))}
                </div>
                {!suggestions.length && (
                  <p>
                    {activeQuery.isFetching && !isDemo
                      ? "Finding your orders…"
                      : activeQuery.isError && !isDemo
                        ? "Your orders could not be loaded. You can still paste a tracking link."
                        : "No matching orders in progress. You can paste a previous order’s link here."}
                  </p>
                )}
              </div>
            )}
          </div>
          <p className="subtle">
            Delivered and cancelled orders leave this list. Their saved tracking
            links still work.
          </p>
          <button className="button">
            Find my feast
            <Icon name="arrow" />
          </button>
          <FormMessage error message={error} />
        </form>
        {isDemo && (
          <div className="notice">
            <div>
              <strong>Explore a sample journey</strong>
              <p>No live order is needed to preview tracking.</p>
              <Link className="text-link" to="/track-order/sample-1001">
                View sample order
                <Icon name="arrow" size={16} />
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
export function TrackingDetails() {
  const { token } = useParams();
  const recent = useSession((state) => state.lastOrder);
  const query = useQuery({
    queryKey: ["tracking", token],
    queryFn: async ({ signal }) => {
      if (isDemo) {
        const order =
          recent?.token === token
            ? recent
            : useDemoStore
                .getState()
                .database.orders.find((item) => item.token === token);
        if (!order)
          throw new Error(
            "This tracking link is not available. Check the token and try again.",
          );
        return order;
      }
      return request(`tracking/${encodeURIComponent(token)}/`, { signal });
    },
    refetchInterval: isDemo ? false : 20000,
  });
  return (
    <section className="container section">
      <PageHeading
        eyebrow="EVERY STEP, A LITTLE CLOSER"
        title={
          <>
            Your feast’s <em>journey.</em>
          </>
        }
      />
      <DemoNotice>
        Sample order tracking · status changes in the demo restaurant workspace
        appear here.
      </DemoNotice>
      <DataState query={query} loading="meal">
        {(order) => (
          <div className="order-layout">
            <div className="track-card">
              <div className="heading-row">
                <div>
                  <span className="eyebrow">{order.number}</span>
                  <h2>
                    {stageNames[stages.indexOf(order.status)] || order.status}
                  </h2>
                </div>
                <Icon name="truck" size={30} />
              </div>
              <Timeline order={order} />
              <button className="text-link" onClick={() => query.refetch()}>
                <Icon name="refresh" size={16} />
                Refresh status
              </button>
            </div>
            <aside className="summary">
              <h2>Your order</h2>
              {order.items.map((item, index) => (
                <p key={index}>
                  {item.quantity} × {item.name}
                </p>
              ))}
              <div className="total">
                <strong>Total</strong>
                <strong>{money(order.total)}</strong>
              </div>
              <p>Need a hand with your order?</p>
              <Link className="text-link" to="/contact">
                Contact the restaurant
                <Icon name="arrow" size={16} />
              </Link>
            </aside>
          </div>
        )}
      </DataState>
    </section>
  );
}
