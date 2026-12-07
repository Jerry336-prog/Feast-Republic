import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useDemoStore } from "../stores/demoStore";
import { isDemo, request, requestList } from "./api";
const paths = {
  menu: "menu/",
  categories: "categories/",
  optionGroups: "menu-options/",
  zones: "delivery-zones/",
  promotions: "offers/",
  orders: "orders/",
  customers: "admin/customers/",
  staff: "admin/staff/",
  notifications: "admin/notifications/",
  settings: "restaurant/",
};
const adminPaths = {
  audit: "admin/audit-logs/",
  menu: "admin/menu/",
  categories: "admin/categories/",
  optionGroups: "admin/menu-options/",
  zones: "admin/delivery-zones/",
  promotions: "admin/promotions/",
  orders: "admin/orders/",
  customers: "admin/customers/",
  staff: "admin/staff/",
  notifications: "admin/notifications/",
};
export function useCollection(
  resource,
  { admin = false, enabled = true } = {},
) {
  return useQuery({
    queryKey: [resource, admin],
    queryFn: async ({ signal }) => {
      if (isDemo) {
        const database = useDemoStore.getState().database;
        if (resource === "menu" && !admin)
          return database.menu.filter(
            (item) =>
              item.published &&
              database.categories.some(
                (category) =>
                  category.id === item.categoryId && category.active,
              ),
          );
        return database[resource];
      }
      const data = await requestList(
        (admin ? adminPaths[resource] : null) || paths[resource],
        { signal },
      );
      return data?.results ?? data;
    },
    enabled,
    staleTime: 30000,
  });
}
export function useSave(resource) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (record) => {
      if (isDemo) return useDemoStore.getState().save(resource, record);
      return request(
        `${adminPaths[resource]}${record.id ? `${record.id}/` : ""}`,
        { method: record.id ? "PATCH" : "POST", body: record },
      );
    },
    onSuccess: () => client.invalidateQueries(),
  });
}
export function useRemove(resource) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id) =>
      isDemo
        ? useDemoStore.getState().remove(resource, id)
        : request(`${adminPaths[resource]}${id}/`, { method: "DELETE" }),
    onSuccess: () => client.invalidateQueries(),
  });
}
export function useSettings() {
  return useQuery({
    queryKey: ["settings", false],
    queryFn: ({ signal }) =>
      isDemo
        ? useDemoStore.getState().database.settings
        : request("restaurant/", { signal }),
    staleTime: 30000,
  });
}
export function useCatalog() {
  return useCollection("menu");
}
