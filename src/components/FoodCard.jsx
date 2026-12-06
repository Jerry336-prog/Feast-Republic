import { Link } from "react-router-dom";
import Icon from "./Icon";
import { money } from "../data/menu";
import useFavourites from "../hooks/useFavourites";
export function MealImage({ item, ...props }) {
  return Number.isInteger(item.imageTile) ? (
    <div className="atlas-frame" role="img" aria-label={item.name}>
      <div
        className="atlas-photo"
        style={{
          backgroundImage: "url(/images/nigerian-menu-atlas.webp)",
          backgroundPosition: `${((item.imageTile % 4) * 100) / 3}% ${(Math.floor(item.imageTile / 4) * 100) / 3}%`,
        }}
      />
    </div>
  ) : item.image ? (
    <img
      src={item.image}
      alt={item.name}
      style={{ objectPosition: item.imagePosition }}
      {...props}
    />
  ) : (
    <div
      className="food-placeholder"
      role="img"
      aria-label={`${item.name} · photograph coming soon`}
    >
      <Icon name={item.category === "Drinks" ? "leaf" : "food"} size={40} />
      <span>{item.name}</span>
      <small>Made for your cravings</small>
    </div>
  );
}
export default function FoodCard({ item }) {
  const { favourites, toggle, pending } = useFavourites();
  return (
    <article className={`food-card ${!item.available ? "unavailable" : ""}`}>
      <div className="food-image">
        <Link to={`/menu/${item.slug}`}>
          <MealImage item={item} loading="lazy" />
        </Link>
        <span className="food-tag">
          {!item.available ? "BACK SOON" : item.tag}
        </span>
        <button
          className={`favourite-button ${favourites.includes(item.id) ? "saved" : ""}`}
          aria-label={`${favourites.includes(item.id) ? "Unsave" : "Save"} ${item.name}`}
          aria-pressed={favourites.includes(item.id)}
          disabled={pending}
          onClick={() => toggle(item.id)}
        >
          <Icon name="heart" size={18} />
        </button>
      </div>
      <div className="food-info">
        <span className="eyebrow muted">{item.category}</span>
        <h3>
          <Link to={`/menu/${item.slug}`}>{item.name}</Link>
        </h3>
        <p>{item.description}</p>
        <div className="food-bottom">
          <strong>
            {item.promoPrice != null && <del>{money(item.price)}</del>}
            {money(item.promoPrice ?? item.price)}
          </strong>
          <Link
            className="add-button"
            to={`/menu/${item.slug}`}
            aria-label={`View and customize ${item.name}`}
          >
            <Icon name="plus" size={18} />
          </Link>
        </div>
      </div>
    </article>
  );
}
