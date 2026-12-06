import Icon from "../components/Icon";
import { Link } from "react-router-dom";
export default function About() {
  return (
    <section className="container section">
      <div className="page-heading">
        <span className="eyebrow">WELCOME TO OUR TABLE</span>
        <h1>
          A republic of
          <br />
          <em>good taste.</em>
        </h1>
        <p>Nigerian favourites. Everyday celebrations. A place for everyone.</p>
      </div>
      <div className="about-layout">
        <img
          src="/images/nigerian-feast-hero.webp"
          alt="A spread of Nigerian dishes"
        />
        <div>
          <span className="eyebrow">THE FEAST WAY</span>
          <h2>
            Familiar food.
            <br />A fresh feeling.
          </h2>
          <p>
            Feast Republic is a Nigerian fast-food concept built around a simple
            idea: a good meal can make an ordinary day feel a little more
            special.
          </p>
          <p>
            From a comforting rice bowl to something fresh off the grill, our
            menu celebrates bold flavours and the pleasure of sharing a table.
          </p>
          <Link to="/menu" className="button">
            Find your favourite <Icon name="arrow" />
          </Link>
        </div>
      </div>
      <p className="image-note">
        Feast Republic is a Group E academic project. Menu, imagery and
        restaurant story are for demonstration.
      </p>
    </section>
  );
}
