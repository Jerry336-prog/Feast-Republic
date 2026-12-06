import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  initialMenu,
  categories,
  optionGroups,
  initialZones,
  initialPromotions,
} from "../data/catalog";
const date = "2026-12-05";
const sampleOrder = (id, name, status, total, items) => ({
  id,
  number: `FR-${id}`,
  customerId: "customer-1",
  name,
  email: "guest@example.com",
  phone: "08000000000",
  address: "Example address · demonstration only",
  zone: "Central delivery zone",
  instructions: "Please call on arrival.",
  status,
  paymentStatus: "PAID",
  total,
  deliveryFee: 1500,
  discount: 0,
  created: `${date}T10:30:00`,
  token: `sample-${id}`,
  items,
  history: [
    { status: "PENDING", at: `${date}T10:30:00` },
    { status, at: `${date}T10:45:00` },
  ],
  assignee: "Restaurant delivery team",
});
const items = [
  {
    id: "sample-line",
    menuId: "jollof-combo",
    name: "Jollof Chicken Combo",
    quantity: 2,
    price: 5000,
    selections: { portion: ["regular"] },
    notes: "",
    optionsLabel: "Regular",
  },
];
export function seedDatabase() {
  return {
    menu: initialMenu,
    categories,
    optionGroups,
    zones: initialZones,
    promotions: initialPromotions,
    orders: [
      sampleOrder("1001", "Demo Customer", "PREPARING", 11500, items),
      sampleOrder("1002", "Sample Guest", "PENDING", 7000, [
        { ...items[0], quantity: 1, price: 5500 },
      ]),
      sampleOrder("1003", "Demo Customer", "DELIVERED", 11500, items),
    ],
    customers: [
      {
        id: "customer-1",
        name: "Demo Customer",
        email: "customer@example.com",
        phone: "08000000000",
        active: true,
      },
    ],
    staff: [
      {
        id: "staff-1",
        name: "Kitchen Team",
        email: "kitchen@example.com",
        role: "staff",
        active: true,
      },
      {
        id: "staff-2",
        name: "Demo Administrator",
        email: "admin@example.com",
        role: "admin",
        active: true,
      },
    ],
    notifications: [
      {
        id: "note-1",
        title: "New paid order FR-1002",
        message: "A sample order is waiting for confirmation.",
        read: false,
        created: `${date}T10:30:00`,
      },
    ],
    settings: {
      name: "Feast Republic",
      email: "",
      phone: "",
      address: "",
      openingTime: "09:00",
      closingTime: "21:00",
      orderingEnabled: true,
      description: "Where flavour belongs.",
    },
    audit: [],
  };
}
export const useDemoStore = create(
  persist(
    (set, get) => ({
      database: seedDatabase(),
      save: (resource, record) => {
        const db = get().database;
        const records = db[resource];
        if (!Array.isArray(records)) throw new Error("Unsupported collection");
        const exists = records.some((item) => item.id === record.id);
        const next = { ...record, id: record.id || crypto.randomUUID() };
        set({
          database: {
            ...db,
            [resource]: exists
              ? records.map((item) => (item.id === next.id ? next : item))
              : [next, ...records],
            audit: [
              {
                id: crypto.randomUUID(),
                action: `${exists ? "Updated" : "Created"} ${resource}`,
                at: new Date().toISOString(),
                actor: "Demo operator",
              },
              ...db.audit,
            ],
          },
        });
        return next;
      },
      remove: (resource, id) =>
        set((state) => ({
          database: {
            ...state.database,
            [resource]: state.database[resource].filter(
              (item) => item.id !== id,
            ),
          },
        })),
      setSettings: (settings) =>
        set((state) => ({ database: { ...state.database, settings } })),
    }),
    {
      name: "feast-republic-demo-v1",
      version: 2,
      migrate: (state) => ({
        ...state,
        database: {
          ...state.database,
          menu: state.database.menu.map((item) => ({
            ...item,
            imageTile: initialMenu.find((seed) => seed.id === item.id)
              ?.imageTile,
          })),
        },
      }),
    },
  ),
);
