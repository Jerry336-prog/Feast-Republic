export const staffPaths = [
  "/admin/dashboard",
  "/admin/orders",
  "/admin/menu",
  "/admin/kitchen",
  "/admin/deliveries",
  "/admin/notifications",
  "/admin/profile",
  "/admin/unauthorized",
];
export function canAccess(user, pathname) {
  if (user?.role === "admin") return true;
  if (user?.role !== "staff") return false;
  const path = pathname.replace(/\/$/, "");
  if (
    [
      "/admin/dashboard",
      "/admin/notifications",
      "/admin/profile",
      "/admin/unauthorized",
    ].includes(path)
  )
    return true;
  const permissions = user.permissions || [
    "orders",
    "kitchen",
    "deliveries",
    "availability",
  ];
  if (path === "/admin/menu") return permissions.includes("availability");
  if (path.startsWith("/admin/orders"))
    return ["orders", "kitchen", "deliveries"].some((key) =>
      permissions.includes(key),
    );
  if (path === "/admin/kitchen") return permissions.includes("kitchen");
  if (path === "/admin/deliveries") return permissions.includes("deliveries");
  return false;
}
