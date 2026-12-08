import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession, useUI } from "../stores/sessionStore";
import { useCartStore } from "../stores/cartStore";
import { useCatalog, useCollection } from "../services/data";
import { isDemo, request, requestList, errorMessage } from "../services/api";
import { useDemoStore } from "../stores/demoStore";
import { unitPrice } from "../utils/commerce";
import { money } from "../data/menu";
import {
  DataState,
  Empty,
  Status,
  Field,
  FormMessage,
  Dialog,
  Confirm,
} from "../components/UI";
import { OrderSummary, Timeline } from "./PaymentsTracking";
import FoodCard from "../components/FoodCard";
import Icon from "../components/Icon";
import useFavourites from "../hooks/useFavourites";
function useOrders() {
  const user = useSession((state) => state.user);
  return useQuery({
    queryKey: ["customer-orders", user?.id],
    queryFn: async ({ signal }) => {
      if (isDemo)
        return useDemoStore
          .getState()
          .database.orders.filter((item) => item.customerId === user.id);
      const data = await requestList("orders/", { signal });
      return data.results ?? data;
    },
  });
}
export function Orders() {
  const query = useOrders();
  return (
    <>
      <div className="section-heading">
        <div>
          <span className="eyebrow">THE GOOD TIMES, REVISITED</span>
          <h2>Your previous feasts.</h2>
        </div>
        <Link to="/menu" className="text-link">
          Start a new order
          <Icon name="arrow" />
        </Link>
      </div>
      <DataState query={query} loading="list">
        {(orders) =>
          orders.length ? (
            <div className="order-history">
              {orders.map((order) => (
                <Link to={`/account/orders/${order.id}`} key={order.id}>
                  <div className="order-history-icon">
                    <Icon name="bag" />
                  </div>
                  <div>
                    <strong>{order.number}</strong>
                    <p>
                      {new Date(order.created).toLocaleDateString("en-NG", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}{" "}
                      ·{" "}
                      {order.items.reduce(
                        (sum, item) => sum + item.quantity,
                        0,
                      )}{" "}
                      items
                    </p>
                  </div>
                  <Status value={order.status} />
                  <strong>{money(order.total)}</strong>
                  <Icon name="chevron" />
                </Link>
              ))}
            </div>
          ) : (
            <Empty
              title="Your first feast is still to come."
              description="Every good order deserves a place in your history."
            />
          )
        }
      </DataState>
    </>
  );
}
export function OrderDetails() {
  const client = useQueryClient();
  const navigate = useNavigate();
  const setCheckout = useSession((state) => state.setCheckout);
  const [cancelling, setCancelling] = useState(null);
  const [busy, setBusy] = useState(false);
  async function cancelOrder() {
    setBusy(true);
    try {
      if (isDemo)
        useDemoStore.getState().save("orders", {
          ...cancelling,
          status: "CANCELLED",
          paymentStatus:
            cancelling.paymentStatus === "PAID"
              ? "REFUND_PENDING"
              : cancelling.paymentStatus,
        });
      else
        await request(`orders/${cancelling.id}/cancel/`, {
          method: "POST",
          body: {},
        });
      await client.invalidateQueries();
      setCancelling(null);
      useUI
        .getState()
        .notify(
          "Order cancelled. Any verified payment will enter refund review.",
        );
    } catch (error) {
      useUI.getState().notify(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  const { id } = useParams();
  const orders = useOrders();
  const menu = useCatalog();
  const groups = useCollection("optionGroups");
  const add = useCartStore((state) => state.add);
  const notify = useUI((state) => state.notify);
  function reorder(order) {
    let added = 0;
    for (const line of order.items) {
      const item = menu.data?.find(
        (value) =>
          value.id === line.menuId && value.available && value.published,
      );
      if (item) {
        add(
          item,
          line.selections || {},
          line.quantity,
          line.notes || "",
          unitPrice(item, line.selections, groups.data || []),
          line.optionsLabel || "",
        );
        added++;
      }
    }
    notify(
      added
        ? `${added} meals added at current menu prices. Review your bag before checkout.`
        : "These meals are not currently available.",
    );
  }
  return (
    <>
      <Link to="/account/orders" className="text-link">
        <Icon name="back" />
        All your orders
      </Link>
      <DataState query={orders} loading="list">
        {(items) => {
          const order = items.find((value) => value.id === id);
          return order ? (
            <div className="order-layout section-top">
              <OrderSummary order={order} />
              <div className="track-card">
                <h2>The journey</h2>
                <Timeline order={order} />
                <div className="stack-actions">
                  <Link className="button" to={`/track-order/${order.token}`}>
                    Track this feast
                  </Link>
                  <button
                    className="button outline"
                    disabled={!menu.data || !groups.data}
                    onClick={() => reorder(order)}
                  >
                    Reorder favourites
                  </button>
                  {order.status === "AWAITING_PAYMENT" && (
                    <button
                      className="button"
                      onClick={() => {
                        setCheckout({ ...order, orderId: order.id });
                        navigate("/payment/processing");
                      }}
                    >
                      Continue payment
                    </button>
                  )}
                  {["AWAITING_PAYMENT", "PENDING", "CONFIRMED"].includes(
                    order.status,
                  ) && (
                    <button
                      className="button outline"
                      onClick={() => setCancelling(order)}
                    >
                      Cancel this order
                    </button>
                  )}
                  <Confirm
                    open={!!cancelling}
                    onClose={() => setCancelling(null)}
                    onConfirm={cancelOrder}
                    busy={busy}
                    title="Cancel this order?"
                    description="Orders can be cancelled before preparation. Verified payments enter refund review."
                  />
                  <Link className="text-link" to="/cart">
                    View your bag
                    <Icon name="arrow" />
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <Empty
              title="Order not found"
              action="/account/orders"
              actionText="Back to your orders"
            />
          );
        }}
      </DataState>
    </>
  );
}
export function Favourites() {
  const query = useCatalog();
  const { favourites } = useFavourites();
  return (
    <>
      <div className="section-heading">
        <div>
          <span className="eyebrow">KEEP THE GOOD ONES CLOSE</span>
          <h2>Your favourites.</h2>
        </div>
      </div>
      <DataState query={query} loading="cards">
        {(items) => {
          const saved = items.filter(
            (item) => item.published && favourites.includes(item.id),
          );
          return saved.length ? (
            <div className="food-grid">
              {saved.map((item) => (
                <FoodCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <Empty
              icon="heart"
              title="A few favourites, just for you."
              description="Tap the heart on a meal to save it here."
            />
          );
        }}
      </DataState>
    </>
  );
}
export function Profile() {
  const session = useSession();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function save(event, password = false) {
    event.preventDefault();
    setError("");
    setMessage("");
    const data = Object.fromEntries(new FormData(event.currentTarget));
    if (password && data.new_password !== data.confirm) {
      setError("Your new passwords do not match.");
      return;
    }
    if (password && isDemo) {
      setError(
        "Password changes are unavailable in this demonstration. No password has been saved.",
      );
      return;
    }
    setBusy(true);
    try {
      let updated;
      if (!isDemo)
        updated = await request(
          password ? "auth/password-change/" : "auth/me/",
          {
            method: password ? "POST" : "PATCH",
            body: data,
          },
        );
      if (!password) {
        if (isDemo) session.setProfile(data);
        else session.setUser(updated);
      }
      setMessage(
        password
          ? "Password updated."
          : isDemo
            ? "Profile updated for this session."
            : "Profile updated.",
      );
    } catch (issue) {
      setError(errorMessage(issue));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="account-form-grid">
      <form className="panel stack-form" onSubmit={save}>
        <span className="eyebrow">THE PERSON BEHIND THE FEAST</span>
        <h2>Your profile</h2>
        <Field
          label="Full name"
          name="name"
          required
          defaultValue={session.profile.name}
        />
        <Field
          label="Email address"
          name="email"
          type="email"
          required
          defaultValue={session.profile.email}
        />
        <Field
          label="Phone number"
          name="phone"
          type="tel"
          pattern={"[0-9()+\\- ]{7,20}"}
          defaultValue={session.profile.phone}
        />
        <button className="button" disabled={busy}>
          Save changes
        </button>
        <FormMessage error message={error} />
        <FormMessage message={message} />
      </form>
      <form
        className="panel stack-form"
        onSubmit={(event) => save(event, true)}
      >
        <span className="eyebrow">KEEP YOUR ACCOUNT YOURS</span>
        <h2>Change password</h2>
        <Field
          label="Current password"
          name="old_password"
          type="password"
          autoComplete="current-password"
          required
        />
        <Field
          label="New password"
          name="new_password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
        />
        <Field
          label="Confirm new password"
          name="confirm"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
        />
        <button className="button outline" disabled={busy}>
          Update password
        </button>
      </form>
    </div>
  );
}
export function Addresses() {
  const session = useSession();
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["addresses", session.user?.id],
    queryFn: () => (isDemo ? session.addresses : requestList("addresses/")),
  });
  const zones = useCollection("zones");
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const notify = useUI((state) => state.notify);
  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const data = {
      ...Object.fromEntries(new FormData(event.currentTarget)),
      id: editing.id || crypto.randomUUID(),
    };
    try {
      if (isDemo)
        session.setAddresses(
          editing.id
            ? session.addresses.map((item) =>
                item.id === editing.id ? data : item,
              )
            : [...session.addresses, data],
        );
      else
        await request(`addresses/${editing.id ? `${editing.id}/` : ""}`, {
          method: editing.id ? "PATCH" : "POST",
          body: data,
        });
      client.invalidateQueries({ queryKey: ["addresses", session.user?.id] });
      setEditing(null);
      notify("Address saved.");
    } catch (issue) {
      setError(errorMessage(issue));
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    setBusy(true);
    try {
      if (isDemo)
        session.setAddresses(
          session.addresses.filter((item) => item.id !== deleting.id),
        );
      else await request(`addresses/${deleting.id}/`, { method: "DELETE" });
      client.invalidateQueries({ queryKey: ["addresses", session.user?.id] });
      setDeleting(null);
    } catch (issue) {
      notify(errorMessage(issue));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="section-heading">
        <div>
          <span className="eyebrow">GOOD FOOD KNOWS WHERE TO FIND YOU</span>
          <h2>Your delivery addresses.</h2>
        </div>
        <button
          className="button"
          onClick={() => {
            setEditing({});
            setError("");
          }}
        >
          <Icon name="plus" size={17} />
          Add address
        </button>
      </div>
      <DataState query={query} loading="list">
        {(items) =>
          items.length ? (
            <div className="address-grid">
              {items.map((item) => (
                <article className="panel" key={item.id}>
                  <Icon name="pin" />
                  <h3>{item.label}</h3>
                  <p>{item.name}</p>
                  <p>{item.address}</p>
                  <p>{item.phone}</p>
                  <div className="inline-actions">
                    <button
                      onClick={() => {
                        setEditing(item);
                        setError("");
                      }}
                    >
                      Edit
                    </button>
                    <button onClick={() => setDeleting(item)}>Remove</button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <Empty
              icon="pin"
              title="Home, work, your favourite spot."
              description="Save an address to make your next checkout easier."
              action={null}
            />
          )
        }
      </DataState>
      <Dialog
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.id ? "Edit address" : "Add an address"}
      >
        <form className="stack-form" onSubmit={save} key={editing?.id || "new"}>
          <Field
            label="Label"
            name="label"
            required
            placeholder="Home or work"
            defaultValue={editing?.label}
          />
          <Field
            label="Recipient name"
            name="name"
            required
            defaultValue={editing?.name}
          />
          <Field
            label="Phone number"
            name="phone"
            type="tel"
            required
            pattern={"[0-9()+\\- ]{7,20}"}
            defaultValue={editing?.phone}
          />
          <Field
            label="Delivery address"
            name="address"
            required
            defaultValue={editing?.address}
          />
          <Field label="Delivery zone">
            <select name="zoneId" required defaultValue={editing?.zoneId || ""}>
              <option value="">Choose a zone</option>
              {zones.data
                ?.filter((item) => item.active)
                .map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
            </select>
          </Field>
          <FormMessage error message={error} />
          <button className="button" disabled={busy}>
            {busy ? "Saving…" : "Save address"}
          </button>
        </form>
      </Dialog>
      <Confirm
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={remove}
        title="Remove this address?"
        description="You can add it again whenever you need it."
        busy={busy}
      />
    </>
  );
}
