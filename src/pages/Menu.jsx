import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useCatalog, useCollection } from "../services/data";
import FoodCard from "../components/FoodCard";
import Icon from "../components/Icon";
import { DataState, Empty, PageHeading, Pagination } from "../components/UI";
export default function Menu() {
  const query = useCatalog();
  const categories = useCollection("categories");
  const [params, setParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const category = params.get("category") || "All favourites";
  const search = params.get("q") || "";
  const sort = params.get("sort") || "featured";
  function change(key, value) {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    setParams(next, { replace: true });
    setPage(1);
  }
  return (
    <section className="container section menu-page">
      <PageHeading
        eyebrow="SOMETHING FOR EVERY CRAVING"
        title={
          <>
            What’s your <em>feast?</em>
          </>
        }
        description="Big flavours, familiar favourites. Find your happy plate."
      />
      <div className="menu-controls">
        <div className="categories" aria-label="Menu categories">
          {[
            "All favourites",
            ...(categories.data || [])
              .filter((item) => item.active)
              .map((item) => item.name),
          ].map((name) => (
            <button
              key={name}
              aria-pressed={category === name}
              className={category === name ? "active" : ""}
              onClick={() =>
                change("category", name === "All favourites" ? "" : name)
              }
            >
              {name}
            </button>
          ))}
        </div>
        <div className="menu-tools">
          <label className="search">
            <Icon name="search" />
            <input
              aria-label="Search meals"
              placeholder="Find a favourite…"
              value={search}
              onChange={(event) => change("q", event.target.value)}
            />
          </label>
          <select
            aria-label="Sort meals"
            value={sort}
            onChange={(event) => change("sort", event.target.value)}
          >
            <option value="featured">Our favourites</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
            <option value="name">Name: A–Z</option>
          </select>
        </div>
      </div>
      <DataState query={query} loading="cards">
        {(items) => {
          const results = items
            .filter(
              (item) =>
                item.published &&
                (category === "All favourites" || item.category === category) &&
                `${item.name} ${item.description}`
                  .toLowerCase()
                  .includes(search.toLowerCase()),
            )
            .sort((a, b) =>
              sort === "price-low"
                ? (a.promoPrice ?? a.price) - (b.promoPrice ?? b.price)
                : sort === "price-high"
                  ? (b.promoPrice ?? b.price) - (a.promoPrice ?? a.price)
                  : sort === "name"
                    ? a.name.localeCompare(b.name)
                    : Number(b.featured) - Number(a.featured),
            );
          return (
            <>
              <p className="results-count">
                {results.length} delicious possibilities
              </p>
              <div className="food-grid">
                {results.slice((page - 1) * 9, page * 9).map((item) => (
                  <FoodCard key={item.id} item={item} />
                ))}
              </div>
              {!results.length && (
                <Empty
                  title="No meals found"
                  description="Try a different category or search."
                  action={null}
                  icon="search"
                />
              )}
              <Pagination
                page={page}
                total={results.length}
                pageSize={9}
                onChange={setPage}
              />
            </>
          );
        }}
      </DataState>
      <p className="image-note">
        Illustrative food images. Sample menu and prices for demonstration.
      </p>
    </section>
  );
}
