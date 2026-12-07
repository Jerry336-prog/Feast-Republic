import { beforeEach, afterEach, describe, it, expect } from "vitest";
import {
  render,
  screen,
  cleanup,
  act,
  within,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "../App";
import { useSession } from "../stores/sessionStore";
import { useDemoStore, seedDatabase } from "../stores/demoStore";
import { useCartStore } from "../stores/cartStore";
function mount(path) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}
beforeEach(() => {
  useSession.getState().logout();
  useCartStore.getState().clear();
  useCartStore.setState({ favourites: [] });
  useDemoStore.setState({ database: seedDatabase() });
});
afterEach(cleanup);
describe("Connected frontend flows", () => {
  it("customizes a meal and carries quantity and options into the bag", async () => {
    const user = userEvent.setup();
    mount("/menu/jollof");
    await screen.findByRole("heading", { name: "Party Jollof Rice" });
    await user.click(screen.getByRole("radio", { name: /Large/ }));
    await user.click(screen.getByRole("checkbox", { name: /Fried plantain/ }));
    await user.click(screen.getByRole("button", { name: "Increase quantity" }));
    await user.click(screen.getByRole("button", { name: /Add to bag/ }));
    await screen.findByRole("heading", { name: "Your feast." });
    expect(useCartStore.getState().lines[0]).toMatchObject({
      quantity: 2,
      price: 4500,
      optionsLabel: "Large, Fried plantain",
    });
    expect(screen.getAllByText("₦9,000").length).toBeGreaterThan(0);
  });
  it("requires authentication for account pages and provides explicit demo access", async () => {
    const user = userEvent.setup();
    mount("/account/orders");
    await screen.findByRole("heading", {
      name: "Welcome back to the republic.",
    });
    await user.click(
      screen.getByRole("button", { name: "Explore a demo account" }),
    );
    await screen.findByRole("heading", { name: "Your previous feasts." });
    expect(await screen.findByText("FR-1001")).toBeInTheDocument();
  });
  it("blocks staff from the financial reports route", async () => {
    useSession.getState().enterDemo("staff");
    mount("/admin/reports");
    expect(
      await screen.findByRole("heading", {
        name: "This area needs a different seat.",
      }),
    ).toBeInTheDocument();
  });
  it("saves an administrative category and exposes it through shared data", async () => {
    useSession.getState().enterDemo("admin");
    const user = userEvent.setup();
    mount("/admin/categories");
    await screen.findByRole("heading", { name: "A place for every flavour." });
    await user.click(screen.getByRole("button", { name: "Add category" }));
    const dialog = screen.getByRole("dialog");
    await user.type(within(dialog).getByLabelText("Name"), "Weekend specials");
    await user.click(
      within(dialog).getByRole("button", { name: "Save changes" }),
    );
    await waitFor(() =>
      expect(
        useDemoStore
          .getState()
          .database.categories.some((item) => item.name === "Weekend specials"),
      ).toBe(true),
    );
    expect(
      await screen.findByRole("cell", { name: "Weekend specials" }),
    ).toBeInTheDocument();
  });
  it("does not show a payment success state when opened without an order", async () => {
    mount("/payment/success");
    expect(
      await screen.findByRole("heading", { name: "No verified order to show" }),
    ).toBeInTheDocument();
  });
  it("completes a labelled demo payment and shows confirmation and secure tracking", async () => {
    useSession.getState().setCheckout({
      name: "Demo guest",
      email: "demo@example.com",
      phone: "08000000000",
      address: "Example street",
      zone: "Central delivery zone",
      deliveryFee: 1500,
      discount: 0,
      subtotal: 2500,
      total: 4000,
      items: [
        {
          id: "test",
          menuId: "jollof",
          name: "Party Jollof Rice",
          quantity: 1,
          price: 2500,
          selections: { portion: ["regular"] },
        },
      ],
    });
    const user = userEvent.setup();
    mount("/payment/processing");
    await user.click(
      await screen.findByRole("button", {
        name: "Simulate successful payment",
      }),
    );
    await screen.findByRole("heading", { name: "Your feast is confirmed." });
    expect(useSession.getState().lastOrder.demo).toBe(true);
    await user.click(
      screen.getByRole("link", { name: /View order confirmation/ }),
    );
    await screen.findByRole("heading", { name: "Good food is on the way." });
    await user.click(screen.getByRole("link", { name: /Track this order/ }));
    expect(
      await screen.findByRole("heading", { name: "Your feast’s journey." }),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole("heading", {
        name: "Order placed and paid",
        level: 3,
      }),
    ).toBeInTheDocument();
  });
});
describe("Route coverage", () => {
  const customerPaths = [
    "/",
    "/menu",
    "/menu/jollof",
    "/offers",
    "/cart",
    "/checkout",
    "/payment/processing",
    "/payment/success",
    "/payment/failed",
    "/order/confirmation",
    "/track-order",
    "/track-order/sample-1001",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
    "/account/orders",
    "/account/orders/1001",
    "/account/addresses",
    "/account/profile",
    "/account/favourites",
    "/about",
    "/contact",
    "/faq",
    "/privacy",
    "/terms",
  ];
  it.each(customerPaths)(
    "renders the customer page %s without an error boundary",
    async (path) => {
      useSession.getState().enterDemo("customer");
      mount(path);
      await waitFor(() => expect(document.querySelector("h1")).not.toBeNull());
      await waitFor(() =>
        expect(
          screen.queryAllByRole("status", { name: "Loading content" }),
        ).toHaveLength(0),
      );
      expect(
        screen.queryByText(
          "An unexpected error interrupted the page. Reload to continue.",
        ),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole("heading", { name: "Lost your appetite?" }),
      ).not.toBeInTheDocument();
    },
  );
  const adminPaths = [
    "/admin/login",
    "/admin/dashboard",
    "/admin/orders",
    "/admin/orders/1001",
    "/admin/kitchen",
    "/admin/menu",
    "/admin/menu/create",
    "/admin/menu/jollof/edit",
    "/admin/categories",
    "/admin/menu-options",
    "/admin/deliveries",
    "/admin/delivery-zones",
    "/admin/payments",
    "/admin/payments/1001",
    "/admin/customers",
    "/admin/customers/customer-1",
    "/admin/promotions",
    "/admin/staff",
    "/admin/reports",
    "/admin/notifications",
    "/admin/settings",
    "/admin/profile",
    "/admin/unauthorized",
  ];
  it.each(adminPaths)("renders the administration page %s", async (path) => {
    useSession.getState().enterDemo("admin");
    mount(path);
    await waitFor(() => expect(document.querySelector("h1")).not.toBeNull());
    await waitFor(() =>
      expect(
        screen.queryAllByRole("status", { name: "Loading content" }),
      ).toHaveLength(0),
    );
    expect(
      screen.queryByText(
        "An unexpected error interrupted the page. Reload to continue.",
      ),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Lost your appetite?" }),
    ).not.toBeInTheDocument();
  });
  it("shows a deliberate 404 for an unknown route", async () => {
    mount("/something-missing");
    expect(
      await screen.findByRole("heading", { name: "Lost your appetite?" }),
    ).toBeInTheDocument();
  });
});
describe("Operational frontend behavior", () => {
  it("lets staff change availability without exposing meal editing controls", async () => {
    useSession.getState().enterDemo("staff");
    const user = userEvent.setup();
    mount("/admin/menu");
    await screen.findByRole("heading", { name: "The heart of the republic." });
    await screen.findByText("Party Jollof Rice");
    expect(
      screen.queryByRole("link", { name: "Add a meal" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Edit Party Jollof Rice" }),
    ).not.toBeInTheDocument();
    const row = screen.getByText("Party Jollof Rice").closest("tr");
    await user.click(within(row).getByRole("button", { name: "Available" }));
    await waitFor(() =>
      expect(
        useDemoStore
          .getState()
          .database.menu.find((item) => item.id === "jollof").available,
      ).toBe(false),
    );
  });
  it("confirms an order through a confirmation dialog and updates history", async () => {
    useSession.getState().enterDemo("admin");
    const user = userEvent.setup();
    mount("/admin/orders/1002");
    await screen.findByRole("heading", { name: "FR-1002", level: 1 });
    await user.click(screen.getByRole("button", { name: "Confirmed" }));
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Confirm" }));
    await waitFor(() =>
      expect(
        useDemoStore
          .getState()
          .database.orders.find((item) => item.id === "1002").status,
      ).toBe("CONFIRMED"),
    );
    expect(
      useDemoStore
        .getState()
        .database.orders.find((item) => item.id === "1002")
        .history.at(-1).status,
    ).toBe("CONFIRMED");
  });
});

it("shows only owned active orders and removes delivered orders from the picker", async () => {
  useSession.getState().enterDemo("customer");
  const initial = useDemoStore.getState().database;
  const template = initial.orders[0];
  const orders = Array.from({ length: 5 }, (_, i) => ({
    ...template,
    id: `test-${i}`,
    number: `FR-ACTIVE-${i}`,
    token: `sample-active-${i}`,
    customerId: "customer-1",
    status: "PREPARING",
  }));
  useDemoStore.setState({
    database: {
      ...initial,
      orders: [
        ...orders,
        {
          ...template,
          id: "stranger",
          number: "FR-STRANGER",
          customerId: "other",
          status: "PREPARING",
        },
      ],
    },
  });
  const user = userEvent.setup();
  mount("/track-order");
  await user.click(screen.getByRole("combobox"));
  expect(screen.getAllByRole("option")).toHaveLength(5);
  expect(screen.queryByText("FR-STRANGER")).not.toBeInTheDocument();
  act(() =>
    useDemoStore.setState({
      database: {
        ...initial,
        orders: orders.map((o, i) =>
          i === 0 ? { ...o, status: "DELIVERED" } : o,
        ),
      },
    }),
  );
  expect(screen.getAllByRole("option")).toHaveLength(4);
  await user.keyboard("{ArrowDown}{Enter}");
  expect(await screen.findByText("FR-ACTIVE-1")).toBeInTheDocument();
});
it("allows completed orders to be opened with their copied tracking link", async () => {
  const initial = useDemoStore.getState().database;
  const completed = { ...initial.orders[0], status: "DELIVERED" };
  useDemoStore.setState({ database: { ...initial, orders: [completed] } });
  const user = userEvent.setup();
  mount("/track-order");
  await user.type(
    screen.getByRole("combobox"),
    `https://feast-republic.vercel.app/track-order/${completed.token}`,
  );
  await user.click(screen.getByRole("button", { name: /Find my feast/ }));
  expect(await screen.findByText(completed.number)).toBeInTheDocument();
});
