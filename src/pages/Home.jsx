import FoodCard from "../components/FoodCard";
import Icon from "../components/Icon";
import { Link } from "react-router-dom";
import { useCatalog } from "../services/data";
import { DataState } from "../components/UI";
import { HomeExtras, CategoryPreview } from "../features/Discovery";
export default function Home() {
  const query = useCatalog();
  return (
    <>
      <section className="feast-hero" aria-labelledby="feast-heading">
        <img
          className="feast-hero-image"
          src="/images/nigerian-feast-hero.webp"
          alt="A Nigerian feast of jollof rice, pepper chicken, fried plantain, suya, and egusi with pounded yam"
          fetchPriority="high"
          width="1672"
          height="941"
        />
        <div className="feast-hero-shade" />
        <div className="feast-hero-content container">
          <span className="feast-hero-kicker">
            <span aria-hidden="true">
              <Icon name="asterisk" size="1em" />
            </span>{" "}
            A TABLE FULL OF NIGERIAN FLAVOUR
          </span>
          <h1 id="feast-heading">
            This is what
            <br />
            <em>home tastes like.</em>
          </h1>
          <p>
            Smoky jollof. Golden plantain. Bold, familiar flavours.
            <br className="desktop-break" /> Pull up a chair. There’s a feast
            with your name on it.
          </p>
          <div className="feast-hero-actions">
            <Link to="/menu" className="button">
              Explore the menu <Icon name="arrow" />
            </Link>
            <Link to="/about" className="feast-story-link">
              The Feast story{" "}
              <span aria-hidden="true">
                <Icon name="diagonal" size="1em" />
              </span>
            </Link>
          </div>
        </div>
        <div className="feast-hero-bottom container">
          <span className="feast-hero-signature">
            Good food. Great company. <i>One republic.</i>
          </span>
          <Link
            className="feast-scroll"
            to="#favourites"
            onClick={(event) => {
              event.preventDefault();
              document.getElementById("favourites").scrollIntoView({
                behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
                  .matches
                  ? "instant"
                  : "smooth",
              });
              document
                .getElementById("favourites")
                .focus({ preventScroll: true });
            }}
          >
            A little more to savour{" "}
            <span aria-hidden="true">
              <Icon name="down" size="1em" />
            </span>
          </Link>
          <span className="feast-hero-caption">
            NIGERIAN ROOTS. EVERYDAY JOY.
          </span>
        </div>
      </section>
      <div className="ticker" aria-hidden="true">
        <span>FRESH INGREDIENTS</span> <Icon name="asterisk" size="1em" />{" "}
        <span>BOLD NIGERIAN FLAVOURS</span> <Icon name="asterisk" size="1em" />{" "}
        <span>MADE FOR YOUR CRAVINGS</span> <Icon name="asterisk" size="1em" />{" "}
        <span>GOOD FOOD, EVERY DAY</span> <Icon name="asterisk" size="1em" />
      </div>
      <CategoryPreview />
      <section id="favourites" className="section container" tabIndex="-1">
        <div className="section-heading">
          <div>
            <span className="eyebrow">THE PEOPLE HAVE GOOD TASTE</span>
            <h2>
              Meet the crowd favourites<span>.</span>
            </h2>
          </div>
          <Link to="/menu" className="text-link">
            Explore the full menu <Icon name="arrow" />
          </Link>
        </div>
        <DataState query={query} loading="cards">
          {(menu) => (
            <div className="food-grid">
              {menu
                .filter((item) => item.published && item.featured)
                .slice(0, 3)
                .map((item) => (
                  <FoodCard key={item.id} item={item} />
                ))}
            </div>
          )}
        </DataState>
        <p className="image-note">
          Food photography is illustrative. Sample menu and prices for this
          project.
        </p>
      </section>
      <section className="story-strip container">
        <div>
          <span className="eyebrow">MORE THAN A MEAL</span>
          <h2>
            For the lunch breaks.
            <br />
            The catch-ups.
            <br />
            <em>The “one more bite”s.</em>
          </h2>
        </div>
        <div>
          <p>
            We believe the best moments happen around good food. So we’re
            bringing familiar Nigerian flavours to the everyday, one delicious
            plate at a time.
          </p>
          <Link to="/about" className="button outline">
            This is our republic <Icon name="arrow" />
          </Link>
        </div>
        <span className="story-flower" aria-hidden="true">
          <Icon name="asterisk" size="1em" />
        </span>
      </section>
      <section className="section container how-section">
        <div>
          <span className="eyebrow">CRAVING TO CONTENTMENT</span>
          <h2>Your feast, in three.</h2>
        </div>
        <div className="steps">
          {[
            [
              "01",
              "Pick your favourites",
              "Find the meal that matches your mood.",
            ],
            [
              "02",
              "Make it yours",
              "Add to your bag and enter your delivery details.",
            ],
            [
              "03",
              "Let the feast begin",
              "Pay online and follow your order’s progress.",
            ],
          ].map(([n, title, text]) => (
            <div key={n}>
              <span>{n}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>
      <HomeExtras />
    </>
  );
}
