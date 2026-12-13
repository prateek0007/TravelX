import "./App.css";
import Scene from "./Scene.jsx";
import { getLocalToday } from "./utils.js";

const SERVICES = [
  { page: "home", label: "Flights", icon: "✈️" },
  { page: "hotels", label: "Hotels", icon: "🏨" },
  { page: "cars", label: "Cars", icon: "🚗" },
  { page: "bikes", label: "Bikes", icon: "🏍️" }
];

const HEROES = {
  home: {
    tag: "YOUR JOURNEY STARTS HERE",
    title: ["The world is waiting.", "Let's get you there."],
    text: "Discover flights, explore destinations and make every journey memorable."
  },
  hotels: {
    tag: "STAY WITH US",
    title: ["A long day deserves", "a lovely room."],
    text: "From simple stays to five-star nights, find a hotel that feels right."
  },
  cars: {
    tag: "HIT THE ROAD",
    title: ["Your trip.", "Your steering wheel."],
    text: "Self-drive cars for city runs, family trips and long highways."
  },
  bikes: {
    tag: "RIDE FREE",
    title: ["Two wheels.", "Endless roads."],
    text: "Scooters for the city and cruisers for the mountains, rented by the day."
  }
};

// Switches between flights, hotels, cars and bikes. Also the only way to do so
// on phones, where the links in the top bar are hidden.
export function ServiceTabs({ page }) {
  return (
    <nav className="service-tabs" aria-label="What to book">
      {SERVICES.map((service) => (
        <a
          key={service.page}
          href={`#${service.page}`}
          className={service.page === page ? "active" : ""}
          aria-current={service.page === page ? "page" : undefined}
        >
          <span aria-hidden="true">{service.icon}</span>
          {service.label}
        </a>
      ))}
    </nav>
  );
}

// The top bar, hero, benefits and footer around every booking page.
function Layout({ page, children }) {
  const hero = HEROES[page];

  return (
    <div className="app-shell">
      <header className="navbar">
        <a className="brand" href="#home">
          <span className="brand-icon">✈</span>
          <span>travel<span className="brand-highlight">X</span></span>
        </a>

        <nav className="nav-links">
          {SERVICES.map((service) => (
            <a
              key={service.page}
              href={`#${service.page}`}
              className={service.page === page ? "active" : ""}
            >
              {service.label}
            </a>
          ))}
          <a href="#why-travelx">Why TravelX</a>
          <a href="#admin">Admin</a>
        </nav>

        <div className="nav-right">
          <span className="nav-support">Need help?</span>
          <button className="login-button" type="button">
            Sign in
          </button>
        </div>
      </header>

      <main id={page}>
        <section className="hero">
          <Scene page={page} />
          <div className="hero-overlay"></div>

          <div className="hero-content">
            <div className="hero-tag">
              <span className="tag-dot"></span>
              {hero.tag}
            </div>

            <h1>
              {hero.title[0]}
              <br />
              <span>{hero.title[1]}</span>
            </h1>

            <p>
              {hero.text}
            </p>
          </div>
        </section>

        {children}

        <section className="benefits-section" id="why-travelx">
          <div className="benefit">
            <span>✦</span>
            <div>
              <h3>Easy booking</h3>
              <p>Flights, stays and rentals, all from one website.</p>
            </div>
          </div>
          <div className="benefit">
            <span>⌖</span>
            <div>
              <h3>Explore destinations</h3>
              <p>Find routes that take you somewhere new.</p>
            </div>
          </div>
          <div className="benefit">
            <span>✓</span>
            <div>
              <h3>Travel with confidence</h3>
              <p>A clear and convenient booking experience.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <a className="brand footer-brand" href="#home">
          <span className="brand-icon">✈</span>
          <span>travel<span className="brand-highlight">X</span></span>
        </a>
        <p>Making every journey a little more memorable.</p>
        <span>© {getLocalToday().slice(0, 4)} TravelX. All rights reserved.</span>
      </footer>
    </div>
  );
}

export default Layout;
