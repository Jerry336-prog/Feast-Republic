import { create } from "zustand";
import { persist } from "zustand/middleware";
export function cartLineKey(menuId, selections = {}, notes = "") {
  const canonical = Object.fromEntries(
    Object.entries(selections)
      .filter(([, ids]) => ids.length)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([group, ids]) => [group, [...ids].sort()]),
  );
  return JSON.stringify([menuId, canonical, notes.trim()]);
}
export const useCartStore = create(
  persist(
    (set) => ({
      lines: [],
      favourites: [],
      promotionCode: "",
      add: (item, selections, quantity, notes, price, optionsLabel) =>
        set((state) => {
          const key = cartLineKey(item.id, selections, notes);
          const match = state.lines.find(
            (line) =>
              cartLineKey(line.menuId, line.selections, line.notes) === key,
          );
          return {
            lines: match
              ? state.lines.map((line) =>
                  line.id === match.id
                    ? {
                        ...line,
                        quantity: Math.min(50, line.quantity + quantity),
                      }
                    : line,
                )
              : [
                  ...state.lines,
                  {
                    id: crypto.randomUUID(),
                    key,
                    menuId: item.id,
                    name: item.name,
                    image: item.image,
                    imageTile: item.imageTile,
                    imagePosition: item.imagePosition,
                    selections,
                    quantity,
                    notes,
                    price,
                    optionsLabel,
                  },
                ],
          };
        }),
      setQuantity: (id, quantity) =>
        set((state) => ({
          lines: state.lines.map((line) =>
            line.id === id
              ? { ...line, quantity: Math.min(50, Math.max(1, quantity)) }
              : line,
          ),
        })),
      remove: (id) =>
        set((state) => ({
          lines: state.lines.filter((line) => line.id !== id),
        })),
      clear: () => set({ lines: [], promotionCode: "" }),
      toggleFavourite: (id) =>
        set((state) => ({
          favourites: state.favourites.includes(id)
            ? state.favourites.filter((value) => value !== id)
            : [...state.favourites, id],
        })),
      setPromotionCode: (promotionCode) => set({ promotionCode }),
    }),
    {
      name: "feast-republic-cart-v2",
      version: 2,
      merge: (persisted, current) => ({
        ...current,
        ...persisted,
        lines: Array.isArray(persisted?.lines)
          ? persisted.lines.filter(
              (line) =>
                typeof line.menuId === "string" &&
                Number.isInteger(line.quantity) &&
                line.quantity > 0 &&
                line.quantity <= 50 &&
                Number.isFinite(line.price) &&
                line.price >= 0,
            )
          : [],
        favourites: Array.isArray(persisted?.favourites)
          ? persisted.favourites
          : [],
      }),
    },
  ),
);
