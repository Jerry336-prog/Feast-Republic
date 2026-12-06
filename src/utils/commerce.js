export function unitPrice(item, selections = {}, groups = []) {
  const extra = groups
    .filter((group) => item.optionGroupIds?.includes(group.id))
    .reduce(
      (sum, group) =>
        sum +
        group.options
          .filter((option) => selections[group.id]?.includes(option.id))
          .reduce((total, option) => total + Number(option.price), 0),
      0,
    );
  return Number(item.promoPrice ?? item.price) + extra;
}
export function validateSelections(item, selections, groups) {
  for (const group of groups.filter((group) =>
    item.optionGroupIds?.includes(group.id),
  )) {
    const selected = selections[group.id] || [];
    if (
      selected.length < (group.required ? Math.max(1, group.min) : group.min) ||
      selected.length > group.max
    )
      return `Choose ${group.min || (group.required ? 1 : 0)}–${group.max} options for ${group.name}.`;
    if (
      selected.some(
        (id) =>
          !group.options.some((option) => option.id === id && option.available),
      )
    )
      return `${group.name} contains an unavailable option.`;
  }
  return null;
}
export function calculateDiscount(promotion, subtotal, date = new Date()) {
  if (
    !promotion ||
    !promotion.active ||
    subtotal < promotion.minimum ||
    promotion.used >= promotion.limit ||
    date < new Date(`${promotion.start}T00:00:00`) ||
    date > new Date(`${promotion.end}T23:59:59`)
  )
    return 0;
  return Math.max(
    0,
    Math.min(
      subtotal,
      promotion.type === "percentage"
        ? Math.min(
            (subtotal * promotion.value) / 100,
            promotion.maxDiscount ?? Infinity,
          )
        : promotion.value,
    ),
  );
}
export const orderStatuses = [
  "AWAITING_PAYMENT",
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "READY",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "REJECTED",
  "CANCELLED",
];
export const transitions = {
  AWAITING_PAYMENT: [],
  PENDING: ["CONFIRMED", "REJECTED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY"],
  READY: ["OUT_FOR_DELIVERY"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: [],
  REJECTED: [],
  CANCELLED: [],
};
export function label(value = "") {
  return value
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/^./, (letter) => letter.toUpperCase());
}
export function csv(rows, columns) {
  const quote = (value) =>
    `"${String(value ?? "")
      .replace(/^[=+@\-\t\r]/, "'$&")
      .replaceAll('"', '""')}"`;
  return [
    columns.map((column) => quote(column.label)),
    ...rows.map((row) => columns.map((column) => quote(row[column.key]))),
  ]
    .map((row) => row.join(","))
    .join("\r\n");
}
export function download(name, body, type = "text/csv;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function safeNext(value) {
  return typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\") &&
    !value.startsWith("/admin")
    ? value
    : "/account/orders";
}
