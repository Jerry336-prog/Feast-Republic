import { describe, it, expect } from "vitest";
import {
  unitPrice,
  validateSelections,
  calculateDiscount,
  csv,
  safeNext,
  transitions,
} from "../utils/commerce";
import { initialMenu, optionGroups, initialPromotions } from "../data/catalog";
import { useCartStore } from "../stores/cartStore";
describe("Meal pricing and selection rules", () => {
  it("adds configurable options to the current promotional base price", () => {
    const meal = initialMenu.find((item) => item.id === "jollof-combo");
    expect(
      unitPrice(
        meal,
        { portion: ["large"], protein: ["beef"], extras: ["dodo"] },
        optionGroups,
      ),
    ).toBe(9000);
  });
  it("rejects missing, excessive and unavailable selections", () => {
    const item = initialMenu[0];
    expect(validateSelections(item, {}, optionGroups)).toMatch(/Portion size/);
    expect(
      validateSelections(item, { portion: ["regular", "large"] }, optionGroups),
    ).toMatch(/Portion size/);
    expect(
      validateSelections(item, { portion: ["unknown"] }, optionGroups),
    ).toMatch(/unavailable/);
    expect(
      validateSelections(item, { portion: ["regular"] }, optionGroups),
    ).toBeNull();
  });
  it("keeps different customizations and notes on separate cart lines", () => {
    const store = useCartStore.getState();
    store.clear();
    store.add(initialMenu[0], { portion: ["regular"] }, 1, "", 2500, "Regular");
    store.add(initialMenu[0], { portion: ["regular"] }, 2, "", 2500, "Regular");
    store.add(initialMenu[0], { portion: ["large"] }, 1, "", 3500, "Large");
    expect(useCartStore.getState().lines).toHaveLength(2);
    expect(useCartStore.getState().lines[0].quantity).toBe(3);
  });
  it("clamps quantities and removes only the selected line", () => {
    const store = useCartStore.getState();
    store.clear();
    store.add(initialMenu[0], {}, 1, "", 2500, "");
    const id = useCartStore.getState().lines[0].id;
    store.setQuantity(id, 99);
    expect(useCartStore.getState().lines[0].quantity).toBe(50);
    store.remove(id);
    expect(useCartStore.getState().lines).toEqual([]);
  });
});
describe("Promotions and safe navigation", () => {
  const offer = initialPromotions[0];
  const date = new Date("2026-12-05T12:00:00");
  it("applies valid discounts, caps large discounts and rejects small orders", () => {
    expect(calculateDiscount(offer, 5000, date)).toBe(500);
    expect(calculateDiscount(offer, 50000, date)).toBe(2000);
    expect(calculateDiscount(offer, 2000, date)).toBe(0);
  });
  it("rejects expired or exhausted promotions", () => {
    expect(calculateDiscount({ ...offer, used: 100 }, 5000, date)).toBe(0);
    expect(calculateDiscount(offer, 5000, new Date("2028-01-01"))).toBe(0);
  });
  it("prevents external or administrative post-login redirects", () => {
    expect(safeNext("//example.com")).toBe("/account/orders");
    expect(safeNext("/admin/staff")).toBe("/account/orders");
    expect(safeNext("/checkout")).toBe("/checkout");
  });
  it("escapes CSV cells and spreadsheet formula prefixes", () => {
    const output = csv(
      [{ name: "=SUM(1,2)", note: 'a"b' }],
      [
        { key: "name", label: "Name" },
        { key: "note", label: "Note" },
      ],
    );
    expect(output).toContain("'=SUM(1,2)");
    expect(output).toContain('a""b');
  });
  it("does not allow unpaid orders or delivered orders into fulfilment", () => {
    expect(transitions.AWAITING_PAYMENT).toEqual([]);
    expect(transitions.DELIVERED).toEqual([]);
    expect(transitions.PENDING).not.toContain("DELIVERED");
  });
});

it("merges an added meal into a server-synchronized cart line", () => {
  const item = { id: "server-meal", name: "Meal", price: 500 };
  useCartStore.setState({
    lines: [
      {
        id: "server-line",
        key: "server-sha256",
        menuId: item.id,
        selections: { group: ["b", "a"] },
        notes: "No pepper",
        quantity: 2,
        price: 500,
      },
    ],
  });
  useCartStore
    .getState()
    .add(item, { group: ["a", "b"] }, 1, "No pepper", 500, "");
  expect(useCartStore.getState().lines).toHaveLength(1);
  expect(useCartStore.getState().lines[0].quantity).toBe(3);
});
