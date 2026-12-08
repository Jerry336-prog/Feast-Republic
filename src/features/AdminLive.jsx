import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { request, apiBase, errorMessage } from "../services/api";
import { useCollection } from "../services/data";
import { useSession, useUI } from "../stores/sessionStore";
import { money } from "../data/menu";
import { label } from "../utils/commerce";
import { DataState, Status, Confirm } from "../components/UI";
import { AdminHeading, OrderTable } from "./AdminCore";
import { OrderSummary } from "./PaymentsTracking";
function useEndpoint(path) {
  return useQuery({
    queryKey: ["live", path],
    queryFn: ({ signal }) => request(path, { signal }),
    refetchInterval: 30000,
  });
}
function Stats({ data }) {
  return (
    <div className="stat-grid">
      {[
        ["Net verified revenue", money(data.netRevenue)],
        ["Orders", data.totalOrders],
        ["Refunded value", money(data.refundedValue)],
        ["Discounts", money(data.discounts)],
      ].map(([title, value]) => (
        <article className="stat-card" key={title}>
          <span>{title}</span>
          <strong>{value}</strong>
        </article>
      ))}
    </div>
  );
}
export function LiveDashboard() {
  const [range, setRange] = useState("all");
  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Africa/Lagos",
  });
  const suffix =
    range === "all"
      ? ""
      : `?from=${range === "today" ? today : today.slice(0, 7) + "-01"}`;
  const query = useEndpoint("admin/dashboard/" + suffix);
  const orders = useCollection("orders", { admin: true });
  const role = useSession((s) => s.user?.role);
  return (
    <>
      <AdminHeading
        title="A good day to serve something great."
        description="Your restaurant, at a glance."
      >
        <select
          aria-label="Dashboard date range"
          value={range}
          onChange={(e) => setRange(e.target.value)}
        >
          <option value="all">All time</option>
          <option value="today">Today</option>
          <option value="month">This month</option>
        </select>
      </AdminHeading>
      <DataState query={query} loading="table">
        {(data) => (
          <>
            {role === "admin" ? (
              <Stats data={data} />
            ) : (
              <div className="stat-grid">
                {[
                  ["Orders", data.totalOrders],
                  ["Pending confirmation", data.pendingOrders],
                  ["Active feasts", data.activeOrders],
                ].map(([title, value]) => (
                  <article className="stat-card" key={title}>
                    <span>{title}</span>
                    <strong>{value}</strong>
                  </article>
                ))}
              </div>
            )}
            <div className="admin-two-column">
              <section className="panel">
                <h2>Order rhythm</h2>
                <div className="bar-chart">
                  {data.statusDistribution.map((item) => (
                    <div key={item.status}>
                      <span>{label(item.status)}</span>
                      <div>
                        <i
                          style={{
                            width: `${(item.count / Math.max(1, data.totalOrders)) * 100}%`,
                          }}
                        />
                      </div>
                      <strong>{item.count}</strong>
                    </div>
                  ))}
                </div>
              </section>
              <section className="panel">
                <h2>Best-selling meals</h2>
                <div className="best-sellers">
                  {data.bestSelling.map((item, i) => (
                    <div key={item.name}>
                      <span>{i + 1}</span>
                      <strong>{item.name}</strong>
                      <small>{item.quantity} sold</small>
                    </div>
                  ))}
                  {!data.bestSelling.length && (
                    <p>No paid meals in this period.</p>
                  )}
                </div>
              </section>
            </div>
            <section className="panel">
              <h2>Fresh from the order book</h2>
              <DataState query={orders} loading="table">
                {(items) => <OrderTable orders={items.slice(0, 5)} />}
              </DataState>
            </section>
          </>
        )}
      </DataState>
    </>
  );
}
export function LivePayments() {
  const query = useEndpoint("admin/payments/");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  return (
    <>
      <AdminHeading
        title="The numbers behind the feast."
        description="Payment attempts and verified refund states."
      />
      <div className="admin-toolbar">
        <input
          aria-label="Search transactions"
          placeholder="Search reference or order"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          aria-label="Payment status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">All states</option>
          {["PAID", "PENDING", "FAILED", "REFUND_PENDING", "REFUNDED"].map(
            (value) => (
              <option key={value}>{value}</option>
            ),
          )}
        </select>
      </div>
      <DataState query={query} loading="table">
        {(items) => (
          <div className="panel table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Order</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Recorded</th>
                </tr>
              </thead>
              <tbody>
                {items
                  .filter(
                    (item) =>
                      (status === "all" ||
                        (item.refundStatus || item.status) === status) &&
                      `${item.reference} ${item.orderNumber}`
                        .toLowerCase()
                        .includes(search.toLowerCase()),
                  )
                  .map((item) => (
                    <tr key={item.id}>
                      <td>
                        <Link
                          className="table-link"
                          to={`/admin/payments/${item.id}`}
                        >
                          {item.reference}
                        </Link>
                      </td>
                      <td>
                        <Link to={`/admin/orders/${item.orderId}`}>
                          {item.orderNumber}
                        </Link>
                      </td>
                      <td>{money(item.amount)}</td>
                      <td>
                        <Status value={item.refundStatus || item.status} />
                      </td>
                      <td>{new Date(item.created).toLocaleString("en-NG")}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
            {!items.length && <p>No payment attempts yet.</p>}
          </div>
        )}
      </DataState>
    </>
  );
}
export function LiveTransaction() {
  const { id } = useParams();
  const query = useEndpoint(`admin/payments/${id}/`);
  const order = useQuery({
    queryKey: ["transaction-order", query.data?.orderId],
    enabled: !!query.data?.orderId,
    queryFn: () => request(`admin/orders/${query.data.orderId}/`),
  });
  const [action, setAction] = useState(null);
  const [busy, setBusy] = useState(false);
  const cache = useQueryClient();
  const notify = useUI((s) => s.notify);
  async function refund() {
    setBusy(true);
    try {
      const payment = query.data;
      await request(
        action === "submit"
          ? `admin/refunds/${payment.refundId}/submit/`
          : "admin/refunds/",
        {
          method: "POST",
          body:
            action === "submit"
              ? { confirm: true }
              : {
                  order_id: payment.orderId,
                  payment_id: payment.id,
                  reason: "Administrator requested review",
                },
        },
      );
      await cache.invalidateQueries();
      setAction(null);
      notify(
        action === "submit"
          ? "Refund submitted. Awaiting provider confirmation."
          : "Refund review requested.",
      );
    } catch (error) {
      notify(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <DataState query={query} loading="table">
      {(payment) => (
        <>
          <AdminHeading
            title="Transaction details"
            description={payment.reference}
          />
          <div className="admin-two-column">
            <DataState query={order} loading="meal">
              {(data) => <OrderSummary order={data} />}
            </DataState>
            <section className="panel detail-list">
              <h2>Payment information</h2>
              <dl>
                <dt>Reference</dt>
                <dd>{payment.reference}</dd>
                <dt>Amount</dt>
                <dd>{money(payment.amount)}</dd>
                <dt>Method</dt>
                <dd>{payment.method}</dd>
                <dt>Status</dt>
                <dd>
                  <Status value={payment.status} />
                </dd>
                <dt>Verified</dt>
                <dd>
                  {payment.verifiedAt
                    ? new Date(payment.verifiedAt).toLocaleString("en-NG")
                    : "Not verified"}
                </dd>
                {payment.refundStatus && (
                  <>
                    <dt>Refund</dt>
                    <dd>
                      <Status value={payment.refundStatus} />
                    </dd>
                  </>
                )}
              </dl>
              {payment.status === "PAID" && !payment.refundId && (
                <button
                  className="button outline"
                  onClick={() => setAction("review")}
                >
                  Request refund review
                </button>
              )}
              {payment.refundStatus === "REFUND_PENDING" && (
                <button className="button" onClick={() => setAction("submit")}>
                  Submit refund request
                </button>
              )}
              {["SUBMITTING", "RECONCILE"].includes(payment.refundStatus) && (
                <p className="notice">
                  Provider reconciliation is required before another refund can
                  be submitted.
                </p>
              )}
            </section>
          </div>
          <Confirm
            open={!!action}
            onClose={() => setAction(null)}
            onConfirm={refund}
            busy={busy}
            title={
              action === "submit"
                ? "Submit this refund?"
                : "Request refund review?"
            }
            description={
              action === "submit"
                ? "This sends the refund request for review. Completion requires confirmation."
                : "This records a review request without transferring money."
            }
          />
        </>
      )}
    </DataState>
  );
}
export function LiveReports() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [kind, setKind] = useState("orders");
  const notify = useUI((s) => s.notify);
  const [busy, setBusy] = useState(false);
  const params = new URLSearchParams({
    ...(from ? { from } : {}),
    ...(to ? { to } : {}),
    kind,
  });
  const query = useEndpoint("admin/reports/sales/?" + params);
  async function exportReport() {
    setBusy(true);
    try {
      const response = await fetch(
        `${apiBase}/admin/reports/export/?${params}`,
        { credentials: "include" },
      );
      if (!response.ok) throw new Error("The report could not be exported.");
      const url = URL.createObjectURL(await response.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = `feast-${kind}.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      notify(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <AdminHeading
        title="A clearer picture of your republic."
        description="Reports reconciled from verified payments and completed refunds."
      />
      <div className="admin-toolbar">
        <label>
          From
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </label>
        <label>
          To
          <input
            type="date"
            min={from}
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </label>
        <label>
          Report
          <select value={kind} onChange={(e) => setKind(e.target.value)}>
            {["orders", "meals", "discounts", "refunds"].map((value) => (
              <option key={value} value={value}>
                {label(value)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <DataState query={query} loading="table">
        {(data) => (
          <>
            <Stats data={data} />
            <section className="panel">
              <h2>{label(kind)} report</h2>
              <p>
                Net revenue includes verified payment attempts less refunds
                confirmed by the payment provider. Pending refunds remain
                separate until completion.
              </p>
              <button
                className="button outline"
                disabled={busy}
                onClick={exportReport}
              >
                {busy ? "Exporting…" : "Export CSV"}
              </button>
            </section>
          </>
        )}
      </DataState>
    </>
  );
}
