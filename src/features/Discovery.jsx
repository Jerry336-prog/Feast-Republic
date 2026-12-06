import { Link } from "react-router-dom";
import { useCollection, useCatalog } from "../services/data";
import { DataState, PageHeading, Empty } from "../components/UI";
import FoodCard from "../components/FoodCard";
import Icon from "../components/Icon";
const faqs = [
  [
    "Can I order without an account?",
    "Absolutely. Guest checkout lets you enter your delivery details and pay online without registering. An account adds saved addresses and order history.",
  ],
  [
    "How do payments work?",
    "Online payment is the only payment method. When the backend is connected, Paystack will process payment and Django will verify it before the restaurant prepares your order.",
  ],
  [
    "Where do you deliver?",
    "Choose an available delivery zone at checkout. Delivery coverage and fees must be confirmed by the restaurant; preview zones are illustrative.",
  ],
  [
    "Can I customize my meal?",
    "Yes. Open a meal to select its available portions, proteins and extras, and leave a short preparation note.",
  ],
  [
    "How do I track my order?",
    "Use your secure tracking link from the order confirmation, or open an order from your account. Tracking shows preparation and delivery stages rather than live GPS.",
  ],
  [
    "What if I have an allergy?",
    "Review the meal information and contact the restaurant before ordering. Preparation notes do not guarantee an allergen-free environment.",
  ],
  [
    "Can I cancel or request a refund?",
    "Contact the restaurant promptly. Orders already being prepared cannot be directly cancelled by customers. Paid orders rejected by the restaurant enter a refund review.",
  ],
  [
    "What happens if payment fails?",
    "Return to the payment screen and retry the same order. Your order will not enter preparation until payment is verified.",
  ],
];
export function FAQList({ limit = faqs.length }) {
  return (
    <div className="faq-list">
      {faqs.slice(0, limit).map(([question, answer]) => (
        <details key={question}>
          <summary>
            {question}
            <Icon name="plus" size={18} />
          </summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  );
}
export function CategoryPreview() {
  const query = useCollection("categories");
  return (
    <section className="container section category-section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">FOLLOW YOUR CRAVING</span>
          <h2>Every mood has a menu.</h2>
        </div>
        <Link to="/menu" className="text-link">
          Find your favourite <Icon name="arrow" />
        </Link>
      </div>
      <DataState query={query}>
        {(items) => (
          <div className="category-grid">
            {items
              .filter((item) => item.active)
              .map((item, index) => (
                <Link
                  key={item.id}
                  to={`/menu?category=${encodeURIComponent(item.name)}`}
                >
                  <span
                    className={`category-symbol category-symbol-${index % 3}`}
                  >
                    <Icon
                      name={
                        item.name === "Drinks"
                          ? "leaf"
                          : index % 2
                            ? "kitchen"
                            : "food"
                      }
                      size={26}
                    />
                  </span>
                  <span>{item.name}</span>
                  <Icon name="chevron" size={16} />
                </Link>
              ))}
          </div>
        )}
      </DataState>
    </section>
  );
}
export function HomeExtras() {
  return (
    <>
      <section className="container offer-banner">
        <div>
          <span className="eyebrow">A LITTLE EXTRA TO LOVE</span>
          <h2>
            A good feast.
            <br />
            <em>An even better deal.</em>
          </h2>
          <p>
            Discover the combinations and offers made for your next craving.
          </p>
          <Link to="/offers" className="button">
            See what’s cooking <Icon name="arrow" />
          </Link>
        </div>
        <span className="offer-art" aria-hidden="true">
          <Icon name="asterisk" size="1em" />
        </span>
      </section>
      <section className="container section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">GOOD FOOD BRINGS US TOGETHER</span>
            <h2>A seat at the table.</h2>
          </div>
          <span className="subtle">Illustrative customer stories</span>
        </div>
        <div className="testimonial-grid">
          {[
            ["“That smoky jollof feeling? This is it.”", "A jollof enthusiast"],
            ["“A little comfort, a lot of flavour.”", "A lunch-break regular"],
            [
              "“The kind of meal you want to share.”",
              "A friend of the republic",
            ],
          ].map(([quote, name]) => (
            <blockquote key={name}>
              <span className="rating-icons" aria-hidden="true">
                {Array.from({ length: 5 }, (_, index) => (
                  <Icon key={index} name="star" size={16} fill="currentColor" />
                ))}
              </span>
              <p>{quote}</p>
              <cite>{name} · Demo testimonial</cite>
            </blockquote>
          ))}
        </div>
      </section>
      <section className="container section faq-preview">
        <div>
          <span className="eyebrow">A FEW THINGS TO KNOW</span>
          <h2>
            Before your
            <br />
            <em>first bite.</em>
          </h2>
          <Link to="/faq" className="text-link">
            All your questions <Icon name="arrow" />
          </Link>
        </div>
        <FAQList limit={4} />
      </section>
    </>
  );
}
export default function Offers() {
  const promotions = useCollection("promotions");
  const menu = useCatalog();
  return (
    <section className="container section">
      <PageHeading
        eyebrow="MORE REASONS TO GATHER"
        title={
          <>
            A little extra <em>joy.</em>
          </>
        }
        description="Good combinations. Delicious possibilities."
      />
      <DataState query={promotions}>
        {(items) => (
          <div className="promotion-grid">
            {items
              .filter((item) => item.active)
              .map((item) => (
                <article className="promotion-card" key={item.id}>
                  <span className="eyebrow">A FEAST REPUBLIC OFFER</span>
                  <h2>{item.name}</h2>
                  <p>{item.description}</p>
                  <div>
                    <code>{item.code}</code>
                    <span>Valid through {item.end}</span>
                  </div>
                  <Link className="button" to="/menu">
                    Build your feast <Icon name="arrow" />
                  </Link>
                </article>
              ))}
            {!items.some((item) => item.active) && (
              <Empty
                title="Fresh offers are on the way"
                description="There’s still plenty to love on the menu."
              />
            )}
          </div>
        )}
      </DataState>
      <div className="section-heading section-top">
        <div>
          <span className="eyebrow">BETTER TOGETHER</span>
          <h2>The complete feast.</h2>
        </div>
      </div>
      <DataState query={menu}>
        {(items) => (
          <div className="food-grid">
            {items
              .filter(
                (item) => item.published && item.category === "Meal Combos",
              )
              .map((item) => (
                <FoodCard key={item.id} item={item} />
              ))}
          </div>
        )}
      </DataState>
    </section>
  );
}
