import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  useCatalog,
  useCollection,
  useSave,
  useRemove,
  useSettings,
} from "../services/data";
import { useDemoStore } from "../stores/demoStore";
import { useSession, useUI } from "../stores/sessionStore";
import { isDemo, request, errorMessage } from "../services/api";
import { AdminHeading } from "./AdminCore";
import {
  DataState,
  Empty,
  Field,
  FormMessage,
  Dialog,
  Confirm,
  Status,
} from "../components/UI";
import { MealImage } from "../components/FoodCard";
import { money } from "../data/menu";
import Icon from "../components/Icon";
export function MenuManagement() {
  const role = useSession((state) => state.user?.role);
  const query = useCollection("menu", { admin: true });
  const save = useSave("menu");
  const [search, setSearch] = useState("");
  const [archive, setArchive] = useState(null);
  const notify = useUI((state) => state.notify);
  return (
    <>
      <AdminHeading
        title="The heart of the republic."
        description="Create meals, set availability and keep your menu fresh."
      >
        {role === "admin" && (
          <Link className="button" to="/admin/menu/create">
            <Icon name="plus" size={18} />
            Add a meal
          </Link>
        )}
      </AdminHeading>
      <div className="admin-toolbar">
        <input
          aria-label="Search menu management"
          placeholder="Search meals or categories"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>
      <DataState query={query}>
        {(items) => (
          <div className="panel table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Meal</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Availability</th>
                  <th>Publication</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items
                  .filter((item) =>
                    `${item.name} ${item.category}`
                      .toLowerCase()
                      .includes(search.toLowerCase()),
                  )
                  .map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="table-meal">
                          <div>
                            <MealImage item={item} />
                          </div>
                          <strong>{item.name}</strong>
                        </div>
                      </td>
                      <td>{item.category}</td>
                      <td>{money(item.promoPrice ?? item.price)}</td>
                      <td>
                        <button
                          className="availability-toggle"
                          disabled={save.isPending}
                          onClick={() =>
                            save.mutate(
                              { ...item, available: !item.available },
                              {
                                onError: (issue) => notify(errorMessage(issue)),
                              },
                            )
                          }
                        >
                          <Status
                            value={item.available ? "AVAILABLE" : "UNAVAILABLE"}
                          />
                        </button>
                      </td>
                      <td>
                        <Status
                          value={item.published ? "PUBLISHED" : "ARCHIVED"}
                        />
                      </td>
                      <td>
                        {role === "admin" && (
                          <div className="inline-actions">
                            <Link
                              to={`/admin/menu/${item.id}/edit`}
                              aria-label={`Edit ${item.name}`}
                            >
                              <Icon name="edit" size={17} />
                            </Link>
                            <button
                              aria-label={`${item.published ? "Archive" : "Restore"} ${item.name}`}
                              onClick={() => setArchive(item)}
                            >
                              <Icon
                                name={item.published ? "trash" : "refresh"}
                                size={17}
                              />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </DataState>
      <Confirm
        open={!!archive}
        onClose={() => setArchive(null)}
        title={archive?.published ? "Archive this meal?" : "Restore this meal?"}
        description="Historical order records are preserved. Archiving hides the meal from the storefront."
        busy={save.isPending}
        onConfirm={async () => {
          try {
            await save.mutateAsync({
              ...archive,
              published: !archive.published,
            });
            setArchive(null);
            notify("Meal publication updated.");
          } catch (issue) {
            notify(errorMessage(issue));
          }
        }}
      />
    </>
  );
}
export function MealEditor() {
  const { id } = useParams();
  const query = useCollection("menu", { admin: true });
  const categories = useCollection("categories", { admin: true });
  const options = useCollection("optionGroups", { admin: true });
  return (
    <>
      <Link to="/admin/menu" className="text-link">
        <Icon name="back" size={16} />
        Back to meals
      </Link>
      <AdminHeading
        title={id ? "A little refinement." : "Something delicious starts here."}
        description="Meal details, customizations and publication in one place."
      />
      <DataState query={query}>
        {(items) => {
          const item = id ? items.find((value) => value.id === id) : {};
          return item ? (
            <MealEditorForm
              key={id || "new"}
              item={item}
              categories={categories.data || []}
              groups={options.data || []}
            />
          ) : (
            <Empty
              title="Meal not found"
              action="/admin/menu"
              actionText="All meals"
            />
          );
        }}
      </DataState>
    </>
  );
}
function MealEditorForm({ item, categories, groups }) {
  const navigate = useNavigate();
  const save = useSave("menu");
  const notify = useUI((state) => state.notify);
  const [image, setImage] = useState(item.image || "");
  const [error, setError] = useState("");
  const [file, setFile] = useState(null);
  const [selected, setSelected] = useState(item.optionGroupIds || []);
  async function imageFile(event) {
    const image = event.target.files?.[0];
    if (!image) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(image.type) ||
      image.size > 2 * 1024 * 1024
    ) {
      setError("Choose a JPG, PNG or WebP image smaller than 2 MB.");
      return;
    }
    setError("");
    setFile(image);
    const reader = new FileReader();
    reader.onload = () => setImage(String(reader.result));
    reader.readAsDataURL(image);
  }
  async function submit(event) {
    event.preventDefault();
    setError("");
    const data = Object.fromEntries(new FormData(event.currentTarget));
    if (data.promoPrice && Number(data.promoPrice) >= Number(data.price)) {
      setError("The promotional price must be lower than the base price.");
      return;
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug)) {
      setError("Use lowercase words separated by hyphens for the slug.");
      return;
    }
    const record = {
      ...item,
      ...data,
      price: Number(data.price),
      promoPrice: data.promoPrice ? Number(data.promoPrice) : null,
      image,
      imageTile: file || image !== item.image ? undefined : item.imageTile,
      category: categories.find((value) => value.id === data.categoryId)?.name,
      available: data.available === "on",
      featured: data.featured === "on",
      published: data.published === "on",
      optionGroupIds: selected,
      tag: data.tag || "MADE FOR YOUR CRAVINGS",
    };
    try {
      if (!isDemo && file) {
        const body = new FormData();
        body.append("image", file);
        const uploaded = await request("admin/menu/images/", {
          method: "POST",
          body,
        });
        record.image = uploaded.url;
      }
      await save.mutateAsync(record);
      notify("Meal saved. Your menu is looking good.");
      navigate("/admin/menu");
    } catch (issue) {
      setError(errorMessage(issue));
    }
  }
  return (
    <form className="admin-editor" onSubmit={submit}>
      <section className="panel stack-form">
        <h2>The delicious details</h2>
        <div className="form-grid">
          <Field
            label="Meal name"
            name="name"
            required
            defaultValue={item.name}
          />
          <Field
            label="URL slug"
            name="slug"
            required
            defaultValue={item.slug}
            placeholder="party-jollof-rice"
          />
          <Field full label="Description">
            <textarea
              name="description"
              required
              rows={4}
              defaultValue={item.description}
            />
          </Field>
          <Field label="Category">
            <select
              name="categoryId"
              required
              defaultValue={item.categoryId || ""}
            >
              <option value="">Select category</option>
              {categories
                .filter((value) => value.active)
                .map((value) => (
                  <option key={value.id} value={value.id}>
                    {value.name}
                  </option>
                ))}
            </select>
          </Field>
          <Field
            label="Base price (₦)"
            name="price"
            type="number"
            min="0"
            step="1"
            required
            defaultValue={item.price}
          />
          <Field
            label="Promotional price (₦)"
            name="promoPrice"
            type="number"
            min="0"
            step="1"
            defaultValue={item.promoPrice ?? ""}
          />
          <Field label="Card label" name="tag" defaultValue={item.tag} />
          <Field full label="Allergen information">
            <textarea name="allergens" rows={2} defaultValue={item.allergens} />
          </Field>
        </div>
        <h3>Meal options</h3>
        <p className="subtle">
          Attach reusable groups managed in Meal options.
        </p>
        <div className="option-chips">
          {groups.map((group) => (
            <label className="checkbox-label" key={group.id}>
              <input
                type="checkbox"
                checked={selected.includes(group.id)}
                onChange={() =>
                  setSelected((previous) =>
                    previous.includes(group.id)
                      ? previous.filter((id) => id !== group.id)
                      : [...previous, group.id],
                  )
                }
              />
              {group.name}
            </label>
          ))}
        </div>
        <div className="checkbox-row">
          <label>
            <input
              type="checkbox"
              name="available"
              defaultChecked={item.available ?? true}
            />
            Available
          </label>
          <label>
            <input
              type="checkbox"
              name="featured"
              defaultChecked={item.featured}
            />
            Featured
          </label>
          <label>
            <input
              type="checkbox"
              name="published"
              defaultChecked={item.published ?? true}
            />
            Published
          </label>
        </div>
        <FormMessage error message={error} />
        <div className="button-row">
          <button className="button" disabled={save.isPending}>
            {save.isPending ? "Saving…" : "Save meal"}
          </button>
          <Link className="button outline" to="/admin/menu">
            Cancel
          </Link>
        </div>
      </section>
      <aside className="panel stack-form">
        <h2>Make it look delicious.</h2>
        <div className="editor-image">
          <MealImage
            item={{
              name: item.name || "Your new meal",
              image,
              imageTile:
                file || image !== item.image ? undefined : item.imageTile,
            }}
          />
        </div>
        <label className="file-upload">
          <Icon name="plus" />
          Choose food image
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={imageFile}
          />
        </label>
        <p className="subtle">
          JPG, PNG or WebP · maximum 2 MB. Live uploads will be sent through
          Django to Supabase Storage.
        </p>
        {image && (
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setImage("");
              setFile(null);
            }}
          >
            Remove image
          </button>
        )}
      </aside>
    </form>
  );
}
const configs = {
  categories: {
    title: "A place for every flavour.",
    description: "Organize the menu into clear, welcoming categories.",
    singular: "category",
    fields: [
      ["name", "Name", "text", true],
      ["position", "Display order", "number", true],
      ["active", "Active", "checkbox"],
    ],
    columns: [
      ["name", "Category"],
      ["position", "Order"],
      ["active", "Status"],
    ],
  },
  zones: {
    title: "Good food, within reach.",
    description: "Delivery coverage and fees, managed in one place.",
    singular: "delivery zone",
    fields: [
      ["name", "Zone name", "text", true],
      ["fee", "Delivery fee (₦)", "number", true],
      ["active", "Active", "checkbox"],
    ],
    columns: [
      ["name", "Delivery zone"],
      ["fee", "Fee"],
      ["active", "Status"],
    ],
  },
  promotions: {
    title: "A little extra to love.",
    description: "Create thoughtful offers and track redemptions.",
    singular: "promotion",
    fields: [
      ["name", "Offer name", "text", true],
      ["code", "Promo code", "text", true],
      ["type", "Discount type", "select", true, ["percentage", "fixed"]],
      ["value", "Discount value", "number", true],
      ["minimum", "Minimum food subtotal (₦)", "number", true],
      ["maxDiscount", "Maximum discount (₦)", "number"],
      ["start", "Starts", "date", true],
      ["end", "Ends", "date", true],
      ["limit", "Usage limit", "number", true],
      ["description", "Description", "textarea", true],
      ["active", "Active", "checkbox"],
    ],
    columns: [
      ["name", "Offer"],
      ["code", "Code"],
      ["value", "Value"],
      ["used", "Used"],
      ["end", "Ends"],
      ["active", "Status"],
    ],
  },
  staff: {
    title: "Good people. Great service.",
    description: "Manage the team and their operational access.",
    singular: "team member",
    fields: [
      ["name", "Full name", "text", true],
      ["email", "Work email", "email", true],
      ["role", "Role", "select", true, ["staff", "admin"]],
      ["active", "Active", "checkbox"],
    ],
    columns: [
      ["name", "Team member"],
      ["email", "Email"],
      ["role", "Role"],
      ["active", "Status"],
    ],
  },
};
export function ResourceManagement({ resource }) {
  const config = configs[resource];
  const query = useCollection(resource, { admin: true });
  const menu = useCatalog();
  const save = useSave(resource);
  const remove = useRemove(resource);
  const notify = useUI((state) => state.notify);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  async function submit(event) {
    event.preventDefault();
    setError("");
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const record = { ...editing, ...values };
    for (const [key, , type] of config.fields)
      record[key] =
        type === "checkbox"
          ? values[key] === "on"
          : type === "number"
            ? values[key] === ""
              ? null
              : Number(values[key])
            : values[key];
    if (resource === "staff")
      record.permissions = new FormData(event.currentTarget).getAll(
        "permissions",
      );
    if (resource === "promotions") {
      record.code = record.code.trim().toUpperCase();
      record.used = editing.used || 0;
      if (
        record.start > record.end ||
        (record.type === "percentage" && record.value > 100)
      ) {
        setError(
          "Check the dates and discount value. Percentage discounts cannot exceed 100%.",
        );
        return;
      }
    }
    if (
      query.data?.some(
        (item) =>
          item.id !== editing.id &&
          (resource === "promotions"
            ? item.code === record.code
            : resource === "staff"
              ? item.email === record.email
              : item.name.toLowerCase() === record.name.toLowerCase()),
      )
    ) {
      setError("A record with those details already exists.");
      return;
    }
    try {
      await save.mutateAsync(record);
      setEditing(null);
      notify(`${config.singular} saved.`);
    } catch (issue) {
      setError(errorMessage(issue));
    }
  }
  return (
    <>
      <AdminHeading title={config.title} description={config.description}>
        <button
          className="button"
          onClick={() => {
            setEditing({
              active: true,
              position: (query.data?.length || 0) + 1,
              fee: 0,
              minimum: 0,
              limit: 100,
              type: "percentage",
              role: "staff",
            });
            setError("");
          }}
        >
          <Icon name="plus" size={18} />
          Add {config.singular}
        </button>
      </AdminHeading>
      {resource === "staff" && (
        <div className="permission-legend">
          <Icon name="shield" />
          <p>
            <strong>Staff:</strong> orders, kitchen, delivery and availability.{" "}
            <strong>Administrators:</strong> full restaurant management.
            Production access must be enforced by Django.
          </p>
        </div>
      )}
      <div className="admin-toolbar">
        <input
          aria-label={`Search ${resource}`}
          placeholder={`Search ${resource}`}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>
      <DataState query={query}>
        {(items) => (
          <div className="panel table-scroll">
            <table>
              <thead>
                <tr>
                  {config.columns.map(([key, title]) => (
                    <th key={key}>{title}</th>
                  ))}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items
                  .filter((item) =>
                    JSON.stringify(item)
                      .toLowerCase()
                      .includes(search.toLowerCase()),
                  )
                  .map((item) => (
                    <tr key={item.id}>
                      {config.columns.map(([key]) => (
                        <td key={key}>
                          {key === "active" ? (
                            <Status
                              value={item.active ? "ACTIVE" : "INACTIVE"}
                            />
                          ) : key === "fee" ? (
                            money(item.fee)
                          ) : (
                            (item[key] ?? "—")
                          )}
                        </td>
                      ))}
                      <td>
                        <div className="inline-actions">
                          <button
                            aria-label={`Edit ${item.name}`}
                            onClick={() => {
                              setEditing(item);
                              setError("");
                            }}
                          >
                            <Icon name="edit" size={17} />
                          </button>
                          {resource !== "staff" && (
                            <button
                              aria-label={`Remove ${item.name}`}
                              onClick={() => {
                                if (
                                  resource === "categories" &&
                                  menu.data?.some(
                                    (meal) => meal.categoryId === item.id,
                                  )
                                ) {
                                  notify(
                                    "This category has meals. Reassign them first, or deactivate the category.",
                                  );
                                  return;
                                }
                                setDeleting(item);
                              }}
                            >
                              <Icon name="trash" size={17} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
            {!items.length && (
              <Empty title={`No ${resource} yet`} action={null} />
            )}
          </div>
        )}
      </DataState>
      <Dialog
        open={!!editing}
        onClose={() => setEditing(null)}
        title={`${editing?.id ? "Edit" : "Add"} ${config.singular}`}
      >
        <form
          key={editing?.id || "new"}
          className="stack-form"
          onSubmit={submit}
        >
          {config.fields.map(([key, title, type, required, options]) =>
            type === "checkbox" ? (
              <label className="checkbox-label" key={key}>
                <input
                  type="checkbox"
                  name={key}
                  defaultChecked={editing?.[key]}
                />
                {title}
              </label>
            ) : (
              <Field key={key} label={title}>
                {type === "select" ? (
                  <select
                    name={key}
                    required={required}
                    defaultValue={editing?.[key]}
                  >
                    {options.map((option) => (
                      <option key={option} value={option}>
                        {labelText(option)}
                      </option>
                    ))}
                  </select>
                ) : type === "textarea" ? (
                  <textarea
                    name={key}
                    required={required}
                    defaultValue={editing?.[key]}
                    rows={3}
                  />
                ) : (
                  <input
                    name={key}
                    type={type}
                    required={required}
                    min={type === "number" ? 0 : undefined}
                    step={type === "number" ? 1 : undefined}
                    defaultValue={editing?.[key] ?? ""}
                  />
                )}
              </Field>
            ),
          )}
          {resource === "staff" && (
            <fieldset className="staff-permissions">
              <legend>Operational permissions</legend>
              {[
                ["orders", "Review orders"],
                ["kitchen", "Manage kitchen queue"],
                ["deliveries", "Manage deliveries"],
                ["availability", "Update meal availability"],
              ].map(([value, title]) => (
                <label className="checkbox-label" key={value}>
                  <input
                    type="checkbox"
                    name="permissions"
                    value={value}
                    defaultChecked={
                      editing?.permissions?.includes(value) ?? true
                    }
                  />
                  {title}
                </label>
              ))}
            </fieldset>
          )}
          {resource === "staff" && (
            <p className="subtle">
              Passwords are never assigned or stored here. Django will handle
              secure account setup.
            </p>
          )}
          <FormMessage error message={error} />
          <button className="button" disabled={save.isPending}>
            {save.isPending ? "Saving…" : "Save changes"}
          </button>
        </form>
      </Dialog>
      <Confirm
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title={`Remove this ${config.singular}?`}
        description="Deactivate instead if this record is still needed. Historical references must be protected by the backend."
        busy={remove.isPending}
        onConfirm={async () => {
          try {
            await remove.mutateAsync(deleting.id);
            setDeleting(null);
            notify("Record removed.");
          } catch (issue) {
            notify(errorMessage(issue));
          }
        }}
      />
    </>
  );
}
function labelText(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
export function MealOptions() {
  const query = useCollection("optionGroups", { admin: true });
  const save = useSave("optionGroups");
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const notify = useUI((state) => state.notify);
  function update(key, value) {
    setEditing((previous) => ({ ...previous, [key]: value }));
  }
  function option(index, key, value) {
    setEditing((previous) => ({
      ...previous,
      options: previous.options.map((item, i) =>
        i === index ? { ...item, [key]: value } : item,
      ),
    }));
  }
  return (
    <>
      <AdminHeading
        title="Make every meal their own."
        description="Reusable portions, proteins, sides and extras."
      >
        <button
          className="button"
          onClick={() => {
            setEditing({
              name: "",
              type: "single",
              required: false,
              min: 0,
              max: 1,
              options: [],
            });
            setError("");
          }}
        >
          <Icon name="plus" />
          Add option group
        </button>
      </AdminHeading>
      <DataState query={query}>
        {(items) => (
          <div className="option-group-grid">
            {items.map((group) => (
              <article className="panel" key={group.id}>
                <div className="heading-row">
                  <h2>{group.name}</h2>
                  <button
                    className="icon-button"
                    aria-label={`Edit ${group.name}`}
                    onClick={() => {
                      setEditing(structuredClone(group));
                      setError("");
                    }}
                  >
                    <Icon name="edit" size={18} />
                  </button>
                </div>
                <p className="subtle">
                  {group.required ? "Required" : "Optional"} ·{" "}
                  {group.type === "single"
                    ? "One selection"
                    : `Up to ${group.max} selections`}
                </p>
                {group.options.map((item) => (
                  <div className="option-summary" key={item.id}>
                    <span>{item.name}</span>
                    <strong>{money(item.price)}</strong>
                    <Status
                      value={item.available ? "AVAILABLE" : "UNAVAILABLE"}
                    />
                  </div>
                ))}
              </article>
            ))}
          </div>
        )}
      </DataState>
      <Dialog
        open={!!editing}
        onClose={() => setEditing(null)}
        title="Meal option group"
      >
        {editing && (
          <form
            className="stack-form"
            onSubmit={async (event) => {
              event.preventDefault();
              setError("");
              if (
                !editing.options.length ||
                editing.min > editing.max ||
                (editing.type === "single" && editing.max !== 1) ||
                editing.max > editing.options.length
              ) {
                setError(
                  "Add options and check the selection limits. Single-choice groups need a maximum of one.",
                );
                return;
              }
              if (
                new Set(
                  editing.options.map((item) => item.name.trim().toLowerCase()),
                ).size !== editing.options.length
              ) {
                setError("Option names must be unique within a group.");
                return;
              }
              try {
                await save.mutateAsync(editing);
                setEditing(null);
                notify("Option group saved.");
              } catch (issue) {
                setError(errorMessage(issue));
              }
            }}
          >
            <Field label="Group name">
              <input
                required
                value={editing.name}
                onChange={(event) => update("name", event.target.value)}
              />
            </Field>
            <Field label="Selection type">
              <select
                value={editing.type}
                onChange={(event) => {
                  update("type", event.target.value);
                  if (event.target.value === "single") update("max", 1);
                }}
              >
                <option value="single">Choose one</option>
                <option value="multiple">Choose multiple</option>
              </select>
            </Field>
            <div className="form-grid">
              <Field label="Minimum selections">
                <input
                  type="number"
                  min={0}
                  required
                  value={editing.min}
                  onChange={(event) =>
                    update("min", Number(event.target.value))
                  }
                />
              </Field>
              <Field label="Maximum selections">
                <input
                  type="number"
                  min={1}
                  required
                  value={editing.max}
                  onChange={(event) =>
                    update("max", Number(event.target.value))
                  }
                />
              </Field>
            </div>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={editing.required}
                onChange={(event) => update("required", event.target.checked)}
              />
              Required selection
            </label>
            <h3>Available options</h3>
            {editing.options.map((item, index) => (
              <div className="option-editor-row" key={item.id}>
                <input
                  aria-label={`Option ${index + 1} name`}
                  required
                  value={item.name}
                  placeholder="Name"
                  onChange={(event) =>
                    option(index, "name", event.target.value)
                  }
                />
                <input
                  aria-label={`Option ${index + 1} price`}
                  type="number"
                  min={0}
                  required
                  value={item.price}
                  onChange={(event) =>
                    option(index, "price", Number(event.target.value))
                  }
                />
                <label>
                  <input
                    aria-label={`Option ${index + 1} available`}
                    type="checkbox"
                    checked={item.available}
                    onChange={(event) =>
                      option(index, "available", event.target.checked)
                    }
                  />
                  Available
                </label>
                <button
                  type="button"
                  className="icon-button"
                  aria-label={`Remove option ${index + 1}`}
                  onClick={() =>
                    update(
                      "options",
                      editing.options.filter((value) => value.id !== item.id),
                    )
                  }
                >
                  <Icon name="close" size={16} />
                </button>
              </div>
            ))}
            <button
              type="button"
              className="text-link"
              onClick={() =>
                update("options", [
                  ...editing.options,
                  {
                    id: crypto.randomUUID(),
                    name: "",
                    price: 0,
                    available: true,
                  },
                ])
              }
            >
              <Icon name="plus" size={16} />
              Add option
            </button>
            <FormMessage error message={error} />
            <button className="button" disabled={save.isPending}>
              Save option group
            </button>
          </form>
        )}
      </Dialog>
    </>
  );
}
export function Notifications() {
  const query = useCollection("notifications", { admin: true });
  const save = useSave("notifications");
  const notify = useUI((state) => state.notify);
  return (
    <>
      <AdminHeading
        title="A little heads-up."
        description="Order updates and operational messages."
      />
      <DataState query={query}>
        {(items) =>
          items.length ? (
            <div className="notification-list">
              {items.map((item) => (
                <article
                  className={`panel ${!item.read ? "unread" : ""}`}
                  key={item.id}
                >
                  <Icon name="bell" />
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.message}</p>
                    <small>
                      {new Date(item.created).toLocaleString("en-NG")}
                    </small>
                  </div>
                  <button
                    className="text-button"
                    disabled={save.isPending || item.read}
                    onClick={() =>
                      save.mutate(
                        { ...item, read: true },
                        { onError: (issue) => notify(errorMessage(issue)) },
                      )
                    }
                  >
                    {item.read ? "Read" : "Mark as read"}
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <Empty icon="bell" title="You’re all caught up." action={null} />
          )
        }
      </DataState>
    </>
  );
}
export function RestaurantSettings() {
  const query = useSettings();
  const client = useQueryClient();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const notify = useUI((state) => state.notify);
  const demoAudit = useDemoStore((state) => state.database.audit);
  const auditQuery = useCollection("audit", { admin: true, enabled: !isDemo });
  const audit = isDemo ? demoAudit : auditQuery.data || [];
  async function submit(event) {
    event.preventDefault();
    setError("");
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const settings = {
      ...values,
      orderingEnabled: values.orderingEnabled === "on",
    };
    if (settings.openingTime >= settings.closingTime) {
      setError(
        "Closing time must be after opening time for this daily schedule.",
      );
      return;
    }
    setBusy(true);
    try {
      if (isDemo) useDemoStore.getState().setSettings(settings);
      else
        await request("admin/settings/", { method: "PATCH", body: settings });
      client.invalidateQueries();
      notify("Restaurant settings saved.");
    } catch (issue) {
      setError(errorMessage(issue));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <AdminHeading
        title="The little details. The big picture."
        description="Restaurant information and ordering availability."
      />
      <DataState query={query}>
        {(settings) => (
          <form className="panel stack-form settings-form" onSubmit={submit}>
            <h2>Business information</h2>
            <div className="form-grid">
              <Field
                label="Restaurant name"
                name="name"
                required
                defaultValue={settings.name}
              />
              <Field
                label="Contact email"
                name="email"
                type="email"
                defaultValue={settings.email}
              />
              <Field
                label="Phone number"
                name="phone"
                type="tel"
                defaultValue={settings.phone}
              />
              <Field
                label="Business address"
                name="address"
                defaultValue={settings.address}
              />
              <Field
                label="Kitchen opens"
                name="openingTime"
                type="time"
                required
                defaultValue={settings.openingTime}
              />
              <Field
                label="Kitchen closes"
                name="closingTime"
                type="time"
                required
                defaultValue={settings.closingTime}
              />
              <Field full label="Business description">
                <textarea
                  name="description"
                  rows={3}
                  defaultValue={settings.description}
                />
              </Field>
            </div>
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="orderingEnabled"
                defaultChecked={settings.orderingEnabled}
              />
              Accept online orders
            </label>
            <p className="subtle">
              Availability and opening hours must also be validated by Django.
              Pausing ordering does not hide the website.
            </p>
            <FormMessage error message={error} />
            <button className="button" disabled={busy}>
              {busy ? "Saving…" : "Save settings"}
            </button>
          </form>
        )}
      </DataState>
      <section className="panel section-top">
        <span className="eyebrow">WORKSPACE ACTIVITY</span>
        <h2>Administrative audit trail</h2>
        {isDemo ? (
          <div className="audit-list">
            {audit.slice(0, 12).map((item) => (
              <div key={item.id}>
                <span>{item.action}</span>
                <small>
                  {item.actor} · {new Date(item.at).toLocaleString("en-NG")}
                </small>
              </div>
            ))}
            {!audit.length && (
              <p className="subtle">Sample changes will appear here.</p>
            )}
          </div>
        ) : (
          <p className="subtle">
            Audit events will be loaded from the authenticated backend.
          </p>
        )}
      </section>
    </>
  );
}
export function AdminProfile() {
  const session = useSession();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  return (
    <>
      <AdminHeading
        title="The person behind the service."
        description="Your workspace profile and account security."
      />
      <div className="account-form-grid">
        <form
          className="panel stack-form"
          onSubmit={async (event) => {
            event.preventDefault();
            setError("");
            try {
              const data = Object.fromEntries(
                new FormData(event.currentTarget),
              );
              if (!isDemo)
                await request("auth/me/", { method: "PATCH", body: data });
              session.setUser({ ...session.user, ...data });
              setMessage("Profile updated.");
            } catch (issue) {
              setError(errorMessage(issue));
            }
          }}
        >
          <h2>Your profile</h2>
          <Field
            label="Full name"
            name="name"
            required
            defaultValue={session.user.name}
          />
          <Field
            label="Email"
            name="email"
            type="email"
            required
            defaultValue={session.user.email || "operator@example.com"}
          />
          <Field label="Role">
            <input readOnly value={session.user.role} />
          </Field>
          <button className="button">Save profile</button>
          <FormMessage message={message} />
          <FormMessage error message={error} />
        </form>
        <section className="panel stack-form">
          <Icon name="shield" size={30} />
          <h2>Keep your workspace secure.</h2>
          <p>
            Use a strong, unique password. Your access level is assigned by the
            restaurant administrator.
          </p>
          <Link to="/forgot-password" className="button outline">
            Request password reset
          </Link>
          <p className="subtle">
            Passwords and role changes must be handled by authenticated Django
            endpoints.
          </p>
        </section>
      </div>
    </>
  );
}
export function Unauthorized() {
  return (
    <section className="container section">
      <Empty
        headingLevel={1}
        icon="shield"
        title="This area needs a different seat."
        description="Your account does not have access to this workspace area."
        action="/admin/dashboard"
        actionText="Back to workspace"
      />
    </section>
  );
}
