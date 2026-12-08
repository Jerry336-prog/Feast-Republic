import {
  LiveDashboard,
  LivePayments,
  LiveTransaction,
  LiveReports,
} from "./AdminLive";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useCollection, useSave } from "../services/data";
import { useSession, useUI } from "../stores/sessionStore";
import { useDemoStore } from "../stores/demoStore";
import { isDemo, request, errorMessage } from "../services/api";
import { money } from "../data/menu";
import { transitions, csv, download, label } from "../utils/commerce";
import {
  DataState,
  Empty,
  Status,
  FormMessage,
  Confirm,
  Dialog,
  Field,
} from "../components/UI";
import Icon from "../components/Icon";
import { OrderSummary, Timeline } from "./PaymentsTracking";
export function AdminHeading({ title, description, children }) {
  return (
    <div className="admin-heading">
      <div>
        <span className="eyebrow">FEAST REPUBLIC WORKSPACE</span>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {children}
    </div>
  );
}
function useAdminOrders() {
  return useCollection("orders", { admin: true });
}
export function Dashboard() {
  return isDemo ? <DemoDashboard /> : <LiveDashboard />;
}
function DemoDashboard() {
  const orders = useAdminOrders();
  const customers = useCollection("customers", { admin: true });
  const role = useSession((state) => state.user?.role);
  const [range, setRange] = useState("all");
  return (
    <>
      <AdminHeading
        title="A good day to serve something great."
        description="Your restaurant, at a glance."
      >
        <select
          aria-label="Dashboard date range"
          value={range}
          onChange={(event) => setRange(event.target.value)}
        >
          <option value="all">All time</option>
          <option value="today">Today</option>
          <option value="month">This month</option>
        </select>
      </AdminHeading>
      <DataState query={orders} loading="table">
        {(all) => {
          const now = new Date();
          const items = all.filter(
            (item) =>
              range === "all" ||
              (range === "today"
                ? item.created.slice(0, 10) === now.toISOString().slice(0, 10)
                : item.created.slice(0, 7) === now.toISOString().slice(0, 7)),
          );
          const paid = items.filter((item) => item.paymentStatus === "PAID");
          const revenue = paid.reduce((sum, item) => sum + item.total, 0);
          const active = items.filter((item) =>
            ["CONFIRMED", "PREPARING", "READY", "OUT_FOR_DELIVERY"].includes(
              item.status,
            ),
          );
          const popular = Object.values(
            items.reduce((result, order) => {
              order.items.forEach((item) => {
                result[item.name] ??= { name: item.name, quantity: 0 };
                result[item.name].quantity += item.quantity;
              });
              return result;
            }, {}),
          )
            .sort((a, b) => b.quantity - a.quantity)
            .slice(0, 4);
          return (
            <>
              <div className="stat-grid">
                {[
                  ...(role === "admin"
                    ? [["Verified revenue", money(revenue), "chart"]]
                    : []),
                  ["Total orders", items.length, "bag"],
                  [
                    "Pending confirmation",
                    items.filter((item) => item.status === "PENDING").length,
                    "clock",
                  ],
                  ["Active feasts", active.length, "kitchen"],
                ].map(([title, value, icon]) => (
                  <article className="stat-card" key={title}>
                    <div>
                      <span>{title}</span>
                      <Icon name={icon} />
                    </div>
                    <strong>{value}</strong>
                    <small>
                      {isDemo ? "Sample data" : "Current selection"}
                    </small>
                  </article>
                ))}
              </div>
              <div className="admin-two-column">
                <section className="panel">
                  <div className="section-heading">
                    <h2>Order rhythm</h2>
                    <span className="subtle">Orders by stage</span>
                  </div>
                  <div
                    className="bar-chart"
                    role="img"
                    aria-label="Order status distribution"
                  >
                    {[
                      "PENDING",
                      "CONFIRMED",
                      "PREPARING",
                      "READY",
                      "OUT_FOR_DELIVERY",
                      "DELIVERED",
                    ].map((status) => {
                      const count = items.filter(
                        (item) => item.status === status,
                      ).length;
                      return (
                        <div key={status}>
                          <span>{label(status)}</span>
                          <div>
                            <i
                              style={{
                                width: `${(count / Math.max(1, items.length)) * 100}%`,
                              }}
                            />
                          </div>
                          <strong>{count}</strong>
                        </div>
                      );
                    })}
                  </div>
                </section>
                <section className="panel">
                  <span className="eyebrow">THE PEOPLE HAVE GOOD TASTE</span>
                  <h2>Best-selling meals</h2>
                  <div className="best-sellers">
                    {popular.length ? (
                      popular.map((item, index) => (
                        <div key={item.name}>
                          <span>{String(index + 1).padStart(2, "0")}</span>
                          <strong>{item.name}</strong>
                          <small>{item.quantity} sold</small>
                        </div>
                      ))
                    ) : (
                      <p>No meals sold in this period.</p>
                    )}
                  </div>
                </section>
              </div>
              <section className="panel">
                <div className="section-heading">
                  <h2>Fresh from the order book</h2>
                  <Link className="text-link" to="/admin/orders">
                    All orders
                    <Icon name="arrow" size={16} />
                  </Link>
                </div>
                <OrderTable orders={items.slice(0, 5)} />
              </section>
              {role === "admin" && (
                <div className="stat-grid secondary-stats">
                  {[
                    [
                      "Completed",
                      items.filter((item) => item.status === "DELIVERED")
                        .length,
                    ],
                    [
                      "Cancelled / rejected",
                      items.filter((item) =>
                        ["CANCELLED", "REJECTED"].includes(item.status),
                      ).length,
                    ],
                    ["Registered customers", customers.data?.length || 0],
                    [
                      "Average paid order",
                      money(paid.length ? revenue / paid.length : 0),
                    ],
                  ].map(([title, value]) => (
                    <article className="stat-card" key={title}>
                      <span>{title}</span>
                      <strong>{value}</strong>
                    </article>
                  ))}
                </div>
              )}
            </>
          );
        }}
      </DataState>
    </>
  );
}
export function OrderTable({ orders }) {
  return orders.length ? (
    <div className="table-scroll order-table-scroll">
      <table className="order-table" role="table">
        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            <th>Placed</th>
            <th>Total</th>
            <th>Payment</th>
            <th>Status</th>
            <th>
              <span className="sr-only">Action</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td data-label="Order">
                <Link to={`/admin/orders/${order.id}`} className="table-link">
                  {order.number}
                </Link>
              </td>
              <td data-label="Customer">{order.name}</td>
              <td data-label="Placed">
                {new Date(order.created).toLocaleDateString("en-NG")}
              </td>
              <td data-label="Total">{money(order.total)}</td>
              <td data-label="Payment">
                <Status value={order.paymentStatus} />
              </td>
              <td data-label="Status">
                <Status value={order.status} />
              </td>
              <td data-label="Action">
                <Link
                  to={`/admin/orders/${order.id}`}
                  aria-label={`View ${order.number}`}
                >
                  <span className="order-action-text">View order</span>
                  <Icon name="chevron" size={18} />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <Empty
      title="No orders in this view"
      description="New orders will appear here."
      action={null}
    />
  );
}
export function AdminOrders() {
  const query = useAdminOrders();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  return (
    <>
      <AdminHeading
        title="Every order. Every little detail."
        description="Review incoming feasts and keep things moving."
      />
      <div className="admin-toolbar">
        <label className="search">
          <Icon name="search" />
          <input
            aria-label="Search orders"
            placeholder="Order number or customer"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        </label>
        <select
          aria-label="Filter order status"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
        >
          <option value="all">All statuses</option>
          {Object.keys(transitions).map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
      </div>
      <DataState query={query} loading="table">
        {(orders) => {
          const filtered = orders.filter(
            (order) =>
              (status === "all" || order.status === status) &&
              `${order.number} ${order.name}`
                .toLowerCase()
                .includes(search.toLowerCase()),
          );
          return (
            <section className="panel">
              <OrderTable orders={filtered.slice((page - 1) * 10, page * 10)} />
              <div className="pagination">
                <button disabled={page === 1} onClick={() => setPage(page - 1)}>
                  Previous
                </button>
                <span>
                  {filtered.length} orders · page {page}
                </span>
                <button
                  disabled={page * 10 >= filtered.length}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </button>
              </div>
            </section>
          );
        }}
      </DataState>
    </>
  );
}
export function AdminOrderDetails() {
  const { id } = useParams();
  const query = useAdminOrders();
  const save = useSave("orders");
  const notify = useUI((state) => state.notify);
  const client = useQueryClient();
  const [transition, setTransition] = useState(null);
  async function change(order, status) {
    try {
      const next = {
        ...order,
        status,
        history: [...order.history, { status, at: new Date().toISOString() }],
        paymentStatus:
          ["REJECTED", "CANCELLED"].includes(status) &&
          order.paymentStatus === "PAID"
            ? "REFUND_PENDING"
            : order.paymentStatus,
      };
      if (isDemo) await save.mutateAsync(next);
      else
        await request(`admin/orders/${id}/status/`, {
          method: "PATCH",
          body: { status },
        });
      client.invalidateQueries();
      setTransition(null);
      notify(`Order ${label(status).toLowerCase()}.`);
    } catch (issue) {
      notify(errorMessage(issue));
    }
  }
  return (
    <>
      <Link to="/admin/orders" className="text-link">
        <Icon name="back" size={16} />
        All orders
      </Link>
      <DataState query={query} loading="table">
        {(orders) => {
          const order = orders.find((item) => item.id === id);
          return order ? (
            <>
              <AdminHeading
                title={order.number}
                description={`Placed ${new Date(order.created).toLocaleString("en-NG")}`}
              >
                <Status value={order.status} />
              </AdminHeading>
              <div className="admin-two-column">
                <OrderSummary order={order} />
                <section className="panel">
                  <h2>Keep the feast moving</h2>
                  <p className="subtle">
                    Only verified paid orders can enter preparation.
                  </p>
                  <div className="stack-actions">
                    {(transitions[order.status] || [])
                      .filter(
                        (status) =>
                          order.paymentStatus === "PAID" ||
                          ["REJECTED", "CANCELLED"].includes(status),
                      )
                      .map((status) => (
                        <button
                          className={
                            ["REJECTED", "CANCELLED"].includes(status)
                              ? "button outline"
                              : "button"
                          }
                          key={status}
                          disabled={save.isPending}
                          onClick={() => setTransition(status)}
                        >
                          {label(status)}
                        </button>
                      ))}
                    {!transitions[order.status]?.length && (
                      <p>No further fulfilment actions.</p>
                    )}
                  </div>
                  <Timeline order={order} />
                </section>
              </div>
              <Confirm
                open={!!transition}
                onClose={() => setTransition(null)}
                title={`Mark order ${label(transition || "").toLowerCase()}?`}
                description={
                  ["REJECTED", "CANCELLED"].includes(transition)
                    ? "A paid order will enter refund review. This does not issue a refund automatically."
                    : "This updates the order timeline and operational queues."
                }
                busy={save.isPending}
                onConfirm={() => change(order, transition)}
              />
            </>
          ) : (
            <Empty
              title="Order not found"
              action="/admin/orders"
              actionText="All orders"
            />
          );
        }}
      </DataState>
    </>
  );
}
export function Kitchen() {
  const query = useAdminOrders();
  const save = useSave("orders");
  const client = useQueryClient();
  const notify = useUI((state) => state.notify);
  async function advance(order) {
    const status = order.status === "CONFIRMED" ? "PREPARING" : "READY";
    try {
      if (isDemo)
        await save.mutateAsync({
          ...order,
          status,
          history: [...order.history, { status, at: new Date().toISOString() }],
        });
      else
        await request(`admin/orders/${order.id}/status/`, {
          method: "PATCH",
          body: { status },
        });
      client.invalidateQueries();
      notify("Kitchen queue updated.");
    } catch (issue) {
      notify(errorMessage(issue));
    }
  }
  return (
    <>
      <AdminHeading
        title="A little care. A lot of flavour."
        description="Paid, confirmed orders ready for the kitchen."
      />
      <DataState query={query} loading="table">
        {(orders) => {
          const queue = orders.filter(
            (order) =>
              order.paymentStatus === "PAID" &&
              ["CONFIRMED", "PREPARING", "READY"].includes(order.status),
          );
          return (
            <div className="kanban">
              {["CONFIRMED", "PREPARING", "READY"].map((status) => (
                <section className="kanban-column" key={status}>
                  <h2>
                    {label(status)}
                    <span>
                      {queue.filter((order) => order.status === status).length}
                    </span>
                  </h2>
                  {queue
                    .filter((order) => order.status === status)
                    .map((order) => (
                      <article key={order.id}>
                        <div className="heading-row">
                          <Link to={`/admin/orders/${order.id}`}>
                            <strong>{order.number}</strong>
                          </Link>
                          <Icon name="clock" size={16} />
                        </div>
                        {order.items.map((item, index) => (
                          <div className="kitchen-line" key={index}>
                            <strong>
                              {item.quantity} × {item.name}
                            </strong>
                            <p>{item.optionsLabel}</p>
                            {item.notes && (
                              <p className="kitchen-note">{item.notes}</p>
                            )}
                          </div>
                        ))}
                        {order.instructions && (
                          <p className="subtle">
                            Delivery: {order.instructions}
                          </p>
                        )}
                        {status !== "READY" && (
                          <button
                            className="button small"
                            disabled={save.isPending}
                            onClick={() => advance(order)}
                          >
                            {status === "CONFIRMED"
                              ? "Start preparation"
                              : "Mark ready"}
                            <Icon name="arrow" size={16} />
                          </button>
                        )}
                      </article>
                    ))}
                  {!queue.some((order) => order.status === status) && (
                    <p className="subtle">All clear for now.</p>
                  )}
                </section>
              ))}
            </div>
          );
        }}
      </DataState>
    </>
  );
}
export function Deliveries() {
  const orders = useAdminOrders();
  const save = useSave("orders");
  const notify = useUI((state) => state.notify);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  return (
    <>
      <AdminHeading
        title="From our kitchen to their table."
        description="Assign delivery and follow each dispatch."
      />
      <DataState query={orders} loading="table">
        {(items) => {
          const deliveries = items.filter(
            (item) =>
              ["READY", "OUT_FOR_DELIVERY", "DELIVERED"].includes(
                item.status,
              ) && item.paymentStatus === "PAID",
          );
          return (
            <div className="delivery-grid">
              {deliveries.map((order) => (
                <article className="panel" key={order.id}>
                  <div className="heading-row">
                    <Link
                      className="table-link"
                      to={`/admin/orders/${order.id}`}
                    >
                      {order.number}
                    </Link>
                    <Status value={order.status} />
                  </div>
                  <h3>{order.name}</h3>
                  <p>{order.address}</p>
                  <p className="subtle">
                    {order.zone} · {money(order.deliveryFee)}
                  </p>
                  <p className="subtle">{order.instructions}</p>
                  <div className="delivery-assignee">
                    <Icon name="truck" size={17} />
                    {order.assignee || "Unassigned"}
                  </div>
                  <div className="inline-actions">
                    {order.status !== "DELIVERED" && (
                      <button
                        onClick={() => {
                          setEditing(order);
                          setError("");
                        }}
                      >
                        Assign delivery
                      </button>
                    )}
                    <Link to={`/admin/orders/${order.id}`}>
                      {order.status === "READY"
                        ? "Dispatch order"
                        : order.status === "OUT_FOR_DELIVERY"
                          ? "Update delivery"
                          : "View details"}
                      <Icon name="arrow" size={14} />
                    </Link>
                  </div>
                </article>
              ))}
              {!deliveries.length && (
                <Empty title="No deliveries in this view" action={null} />
              )}
            </div>
          );
        }}
      </DataState>
      <Dialog
        open={!!editing}
        onClose={() => setEditing(null)}
        title="Assign this delivery"
      >
        <form
          className="stack-form"
          onSubmit={async (event) => {
            event.preventDefault();
            try {
              const data = Object.fromEntries(
                new FormData(event.currentTarget),
              );
              await save.mutateAsync({ ...editing, ...data });
              setEditing(null);
              notify("Delivery assignment saved.");
            } catch (issue) {
              setError(errorMessage(issue));
            }
          }}
        >
          <Field
            label="Delivery contact or team"
            name="assignee"
            required
            defaultValue={editing?.assignee}
          />
          <Field label="Dispatch notes">
            <textarea
              name="dispatchNotes"
              defaultValue={editing?.dispatchNotes}
              rows={3}
            />
          </Field>
          <FormMessage error message={error} />
          <button className="button" disabled={save.isPending}>
            Save assignment
          </button>
        </form>
      </Dialog>
    </>
  );
}
export function Payments() {
  return isDemo ? <DemoPayments /> : <LivePayments />;
}
function DemoPayments() {
  const orders = useAdminOrders();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  return (
    <>
      <AdminHeading
        title="The numbers behind the feast."
        description="Verified transactions, payment states and refund reviews."
      />
      <div className="admin-toolbar">
        <input
          aria-label="Search transactions"
          placeholder="Search reference or order"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select
          aria-label="Payment status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="all">All payment states</option>
          {["PAID", "PENDING", "FAILED", "REFUND_PENDING", "REFUNDED"].map(
            (value) => (
              <option key={value}>{value}</option>
            ),
          )}
        </select>
      </div>
      <DataState query={orders} loading="table">
        {(items) => (
          <div className="panel table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Order</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Placed</th>
                </tr>
              </thead>
              <tbody>
                {items
                  .filter(
                    (item) =>
                      (status === "all" || item.paymentStatus === status) &&
                      `${item.id} ${item.number}`
                        .toLowerCase()
                        .includes(search.toLowerCase()),
                  )
                  .map((order) => (
                    <tr key={order.id}>
                      <td>
                        <Link
                          className="table-link"
                          to={`/admin/payments/${order.id}`}
                        >
                          TX-{order.id}
                        </Link>
                      </td>
                      <td>{order.number}</td>
                      <td>{money(order.total)}</td>
                      <td>
                        <Status value={order.paymentStatus} />
                      </td>
                      <td>
                        {new Date(order.created).toLocaleDateString("en-NG")}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </DataState>
    </>
  );
}
export function Transaction() {
  return isDemo ? <DemoTransaction /> : <LiveTransaction />;
}
function DemoTransaction() {
  const { id } = useParams();
  const orders = useAdminOrders();
  const notify = useUI((state) => state.notify);
  const client = useQueryClient();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  async function refund(order) {
    setBusy(true);
    try {
      if (isDemo)
        useDemoStore
          .getState()
          .save("orders", { ...order, paymentStatus: "REFUND_PENDING" });
      else
        await request("admin/refunds/", {
          method: "POST",
          body: {
            order_id: order.id,
            reason: "Administrator requested review",
          },
        });
      client.invalidateQueries();
      setConfirm(false);
      notify("Refund review requested. The restaurant team will follow up.");
    } catch (issue) {
      notify(errorMessage(issue));
    } finally {
      setBusy(false);
    }
  }
  return (
    <DataState query={orders} loading="table">
      {(items) => {
        const order = items.find((item) => item.id === id);
        return order ? (
          <>
            <AdminHeading
              title={`Transaction TX-${id}`}
              description="A transaction record and its associated order."
            />
            <div className="admin-two-column">
              <OrderSummary order={order} />
              <section className="panel detail-list">
                <h2>Payment information</h2>
                <dl>
                  <dt>Reference</dt>
                  <dd>TX-{id}</dd>
                  <dt>Amount</dt>
                  <dd>{money(order.total)}</dd>
                  <dt>Currency</dt>
                  <dd>NGN</dd>
                  <dt>Method</dt>
                  <dd>Online payment</dd>
                  <dt>Status</dt>
                  <dd>
                    <Status value={order.paymentStatus} />
                  </dd>
                  <dt>Verification</dt>
                  <dd>
                    {isDemo
                      ? "Sample record, not a real verified transaction"
                      : "Verified transaction"}
                  </dd>
                  <dt>Recorded</dt>
                  <dd>{new Date(order.created).toLocaleString("en-NG")}</dd>
                </dl>
                {order.paymentStatus === "PAID" && (
                  <button
                    className="button outline"
                    onClick={() => setConfirm(true)}
                  >
                    Request refund review
                  </button>
                )}
                {order.paymentStatus === "REFUND_PENDING" && (
                  <p className="notice">Refund is under review.</p>
                )}
              </section>
            </div>
            <Confirm
              open={confirm}
              onClose={() => setConfirm(false)}
              onConfirm={() => refund(order)}
              busy={busy}
              title="Request refund review?"
              description="This records a refund request. It does not send money or mark the refund complete."
            />
          </>
        ) : (
          <Empty
            title="Transaction not found"
            action="/admin/payments"
            actionText="All transactions"
          />
        );
      }}
    </DataState>
  );
}
export function Customers() {
  const query = useCollection("customers", { admin: true });
  const [search, setSearch] = useState("");
  return (
    <>
      <AdminHeading
        title="The people around our table."
        description="Registered customers and their relationship with the republic."
      />
      <div className="admin-toolbar">
        <input
          aria-label="Search customers"
          placeholder="Search name or email"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>
      <DataState query={query} loading="table">
        {(items) => (
          <div className="panel table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {items
                  .filter((item) =>
                    `${item.name} ${item.email}`
                      .toLowerCase()
                      .includes(search.toLowerCase()),
                  )
                  .map((item) => (
                    <tr key={item.id}>
                      <td>
                        <Link
                          className="table-link"
                          to={`/admin/customers/${item.id}`}
                        >
                          {item.name}
                        </Link>
                      </td>
                      <td>{item.email}</td>
                      <td>{item.phone}</td>
                      <td>
                        <Status value={item.active ? "ACTIVE" : "INACTIVE"} />
                      </td>
                      <td>
                        <Link
                          to={`/admin/customers/${item.id}`}
                          aria-label={`View ${item.name}`}
                        >
                          <Icon name="chevron" size={17} />
                        </Link>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </DataState>
    </>
  );
}
export function CustomerDetails() {
  const { id } = useParams();
  const customers = useCollection("customers", { admin: true });
  const orders = useAdminOrders();
  return (
    <DataState query={customers} loading="table">
      {(items) => {
        const customer = items.find((item) => item.id === id);
        const history =
          orders.data?.filter((order) => order.customerId === id) || [];
        return customer ? (
          <>
            <AdminHeading
              title={customer.name}
              description="Customer profile and order history."
            />
            <div className="stat-grid">
              <article className="stat-card">
                <span>Orders</span>
                <strong>{history.length}</strong>
              </article>
              <article className="stat-card">
                <span>Paid order value</span>
                <strong>
                  {money(
                    history
                      .filter((item) => item.paymentStatus === "PAID")
                      .reduce((sum, item) => sum + item.total, 0),
                  )}
                </strong>
              </article>
              <article className="stat-card">
                <span>Email</span>
                <p>{customer.email}</p>
              </article>
            </div>
            <section className="panel">
              <h2>Order history</h2>
              <OrderTable orders={history} />
            </section>
          </>
        ) : (
          <Empty
            title="Customer not found"
            action="/admin/customers"
            actionText="All customers"
          />
        );
      }}
    </DataState>
  );
}
export function Reports() {
  return isDemo ? <DemoReports /> : <LiveReports />;
}
function DemoReports() {
  const query = useAdminOrders();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [kind, setKind] = useState("orders");
  return (
    <>
      <AdminHeading
        title="A clearer picture of your republic."
        description="Date-filtered sales, discounts, refunds and meal performance."
      />
      <div className="admin-toolbar">
        <label>
          From
          <input
            type="date"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
          />
        </label>
        <label>
          To
          <input
            type="date"
            min={from}
            value={to}
            onChange={(event) => setTo(event.target.value)}
          />
        </label>
        <label>
          Report
          <select
            value={kind}
            onChange={(event) => setKind(event.target.value)}
          >
            <option value="orders">Orders & transactions</option>
            <option value="meals">Meal performance</option>
            <option value="discounts">Discounts</option>
            <option value="refunds">Refunds</option>
          </select>
        </label>
      </div>
      <DataState query={query} loading="table">
        {(items) => {
          const orders = items.filter(
            (item) =>
              (!from || item.created.slice(0, 10) >= from) &&
              (!to || item.created.slice(0, 10) <= to),
          );
          const paid = orders.filter((item) => item.paymentStatus === "PAID");
          const refunded = orders.filter(
            (item) => item.paymentStatus === "REFUNDED",
          );
          const revenue = paid.reduce((sum, item) => sum + item.total, 0);
          const meals = Object.values(
            paid.reduce((result, order) => {
              order.items.forEach((item) => {
                result[item.name] ??= {
                  name: item.name,
                  quantity: 0,
                  revenue: 0,
                };
                result[item.name].quantity += item.quantity;
                result[item.name].revenue += item.price * item.quantity;
              });
              return result;
            }, {}),
          );
          const rows =
            kind === "meals"
              ? meals
              : kind === "refunds"
                ? orders.filter((item) =>
                    ["REFUNDED", "REFUND_PENDING"].includes(item.paymentStatus),
                  )
                : kind === "discounts"
                  ? orders.filter((item) => item.discount > 0)
                  : orders;
          const columns =
            kind === "meals"
              ? [
                  { key: "name", label: "Meal" },
                  { key: "quantity", label: "Quantity" },
                  { key: "revenue", label: "Food revenue NGN" },
                ]
              : [
                  { key: "number", label: "Order" },
                  { key: "created", label: "Created" },
                  { key: "total", label: "Total NGN" },
                  { key: "discount", label: "Discount NGN" },
                  { key: "paymentStatus", label: "Payment status" },
                  { key: "status", label: "Order status" },
                ];
          return (
            <>
              <div className="stat-grid">
                <article className="stat-card">
                  <span>Verified paid revenue</span>
                  <strong>{money(revenue)}</strong>
                </article>
                <article className="stat-card">
                  <span>Orders</span>
                  <strong>{orders.length}</strong>
                </article>
                <article className="stat-card">
                  <span>Refunded value</span>
                  <strong>
                    {money(refunded.reduce((sum, item) => sum + item.total, 0))}
                  </strong>
                </article>
                <article className="stat-card">
                  <span>Discounts</span>
                  <strong>
                    {money(
                      paid.reduce((sum, item) => sum + (item.discount || 0), 0),
                    )}
                  </strong>
                </article>
              </div>
              <div className="panel">
                <div className="section-heading">
                  <h2>{label(kind)} report</h2>
                  <button
                    className="button outline"
                    onClick={() =>
                      download(
                        `${isDemo ? "sample-" : ""}feast-${kind}.csv`,
                        csv(rows, columns),
                      )
                    }
                  >
                    <Icon name="download" size={17} />
                    Export CSV
                  </button>
                </div>
                <p className="subtle">
                  Unpaid, failed, refunded and refund-pending records are
                  excluded from paid revenue. Reports will reconcile payment and
                  refund events.
                </p>
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        {columns.map((column) => (
                          <th key={column.key}>{column.label}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row, index) => (
                        <tr key={index}>
                          {columns.map((column) => (
                            <td key={column.key}>{row[column.key] ?? "—"}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {!rows.length && (
                    <Empty title="No records in this period" action={null} />
                  )}
                </div>
              </div>
            </>
          );
        }}
      </DataState>
    </>
  );
}
