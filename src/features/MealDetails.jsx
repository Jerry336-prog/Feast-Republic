import { useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { useCatalog, useCollection } from "../services/data";
import { useCartStore } from "../stores/cartStore";
import { useUI } from "../stores/sessionStore";
import { DataState, FormMessage, Status } from "../components/UI";
import { MealImage } from "../components/FoodCard";
import Icon from "../components/Icon";
import { money } from "../data/menu";
import { unitPrice, validateSelections } from "../utils/commerce";
export default function MealDetails() {
  const { slug } = useParams();
  const query = useCatalog();
  const groups = useCollection("optionGroups");
  return (
    <section className="container section">
      <Link className="text-link" to="/menu">
        <Icon name="back" />
        Back to the menu
      </Link>
      <DataState query={query} loading="meal">
        {(items) => {
          const item = items.find(
            (value) => value.slug === slug && value.published,
          );
          return item ? (
            <DataState query={groups} loading="form">
              {(options) => (
                <MealForm key={slug} item={item} groups={options} />
              )}
            </DataState>
          ) : (
            <div className="empty-state">
              <h1>Meal not found</h1>
              <Link to="/menu" className="button">
                Explore other favourites
              </Link>
            </div>
          );
        }}
      </DataState>
    </section>
  );
}
function MealForm({ item, groups }) {
  const [params] = useSearchParams();
  const lines = useCartStore((state) => state.lines);
  const editing = lines.find((line) => line.id === params.get("edit"));
  const add = useCartStore((state) => state.add);
  const remove = useCartStore((state) => state.remove);
  const navigate = useNavigate();
  const notify = useUI((state) => state.notify);
  const relevant = groups.filter((group) =>
    item.optionGroupIds.includes(group.id),
  );
  const [selections, setSelections] = useState(
    editing?.selections ||
      Object.fromEntries(
        relevant
          .filter((group) => group.required)
          .map((group) => [
            group.id,
            [group.options.find((option) => option.available)?.id].filter(
              Boolean,
            ),
          ]),
      ),
  );
  const [quantity, setQuantity] = useState(editing?.quantity || 1);
  const [notes, setNotes] = useState(editing?.notes || "");
  const [error, setError] = useState("");
  const price = unitPrice(item, selections, groups);
  function choose(group, id) {
    setSelections((previous) => {
      const selected = previous[group.id] || [];
      return {
        ...previous,
        [group.id]:
          group.type === "single"
            ? [id]
            : selected.includes(id)
              ? selected.filter((value) => value !== id)
              : [...selected, id],
      };
    });
  }
  function submit(event) {
    event.preventDefault();
    const issue = validateSelections(item, selections, groups);
    if (issue) {
      setError(issue);
      return;
    }
    const optionsLabel = relevant
      .flatMap((group) =>
        group.options
          .filter((option) => selections[group.id]?.includes(option.id))
          .map((option) => option.name),
      )
      .join(", ");
    if (editing) remove(editing.id);
    add(item, selections, quantity, notes.trim(), price, optionsLabel);
    notify(
      editing
        ? "Your meal has been updated."
        : "A little happiness added to your bag.",
    );
    navigate("/cart");
  }
  return (
    <div className="meal-detail">
      <div className="meal-detail-image">
        <MealImage item={item} />
        <span>Illustrative food image</span>
      </div>
      <form onSubmit={submit} className="meal-detail-form">
        <span className="eyebrow">{item.category}</span>
        <h1>{item.name}</h1>
        <div className="meal-price">
          {item.promoPrice != null && <del>{money(item.price)}</del>}
          <strong>{money(item.promoPrice ?? item.price)}</strong>
          <Status value={item.available ? "Available" : "Unavailable"} />
        </div>
        <p>{item.description}</p>
        {relevant.map((group) => (
          <fieldset key={group.id}>
            <legend>
              {group.name}
              <small>
                {group.required ? "Required" : "Optional"} ·{" "}
                {group.type === "single"
                  ? "Choose one"
                  : `Choose up to ${group.max}`}
              </small>
            </legend>
            {group.options.map((option) => (
              <label className="option-row" key={option.id}>
                <input
                  type={group.type === "single" ? "radio" : "checkbox"}
                  name={group.id}
                  checked={selections[group.id]?.includes(option.id) || false}
                  disabled={!option.available}
                  onChange={() => choose(group, option.id)}
                />
                <span>
                  {option.name}
                  {!option.available ? " · unavailable" : ""}
                </span>
                <strong>
                  {option.price ? `+ ${money(option.price)}` : "Included"}
                </strong>
              </label>
            ))}
          </fieldset>
        ))}
        <label className="field-label">
          Preparation notes <small>Optional · 250 characters maximum</small>
          <textarea
            value={notes}
            maxLength={250}
            rows={3}
            placeholder="Anything you’d like us to know?"
            onChange={(event) => setNotes(event.target.value)}
          />
        </label>
        <p className="allergen-note">
          <Icon name="alert" size={15} />
          {item.allergens}
        </p>
        <FormMessage error message={error} />
        <div className="meal-purchase">
          <div className="quantity">
            <button
              type="button"
              disabled={quantity === 1}
              onClick={() => setQuantity(quantity - 1)}
              aria-label="Decrease quantity"
            >
              <Icon name="minus" size={16} />
            </button>
            <span>{quantity}</span>
            <button
              type="button"
              disabled={quantity >= 50}
              onClick={() => setQuantity(quantity + 1)}
              aria-label="Increase quantity"
            >
              <Icon name="plus" size={16} />
            </button>
          </div>
          <button className="button" disabled={!item.available}>
            {item.available
              ? `${editing ? "Update bag" : "Add to bag"} · ${money(price * quantity)}`
              : "Currently unavailable"}
            <Icon name="bag" />
          </button>
        </div>
      </form>
    </div>
  );
}
