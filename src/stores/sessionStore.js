import { create } from "zustand";
// Authentication and private customer information deliberately stay in memory.
export const useSession = create((set) => ({
  user: null,
  demoRole: null,
  addresses: [],
  profile: { name: "Demo Customer", email: "customer@example.com", phone: "" },
  lastOrder: null,
  checkout: null,
  setUser: (user) =>
    set({
      user,
      profile: {
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
      },
    }),
  enterDemo: (role) =>
    set({
      demoRole: role,
      user: {
        id: role === "customer" ? "customer-1" : "operator-demo",
        name: role === "customer" ? "Demo Customer" : "Demo Operator",
        role,
      },
    }),
  logout: () =>
    set({
      user: null,
      demoRole: null,
      addresses: [],
      lastOrder: null,
      checkout: null,
    }),
  setProfile: (profile) => set({ profile }),
  setAddresses: (addresses) => set({ addresses }),
  setCheckout: (checkout) => set({ checkout }),
  setLastOrder: (lastOrder) => set({ lastOrder }),
}));
export const useUI = create((set) => ({
  toast: null,
  notify: (message) => set({ toast: { message, id: crypto.randomUUID() } }),
  dismiss: () => set({ toast: null }),
}));
