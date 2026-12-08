import { useState } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Card from "./components/Card";
import Button from "./components/Button";
import Form from "./components/Form";
import "./App.css";

// Initial sample dataset passed dynamically into Card via map() and props
const INITIAL_CARDS = [
  {
    id: 1,
    category: "Props",
    title: "Reusable Component Architecture",
    description:
      "Components accept custom inputs through props, enabling one Card component to display distinct categories, headings, and descriptions without duplicated code.",
  },
  {
    id: 2,
    category: "useState Hook",
    title: "Reactive State Management",
    description:
      "React useState tracks interactive values like click counters, toggles, and form fields, updating only the affected UI parts whenever state changes.",
  },
  {
    id: 3,
    category: "Array.map()",
    title: "Dynamic List Rendering",
    description:
      "Arrays of JavaScript objects are mapped directly to JSX components using unique key props so lists grow or reset seamlessly from state.",
  },
];

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Cards", href: "#cards" },
  { label: "Buttons", href: "#buttons" },
  { label: "Form", href: "#contact" },
];

function App() {
  // State for dynamic cards rendered via map()
  const [cards, setCards] = useState(INITIAL_CARDS);

  // State for Button component click interactions
  const [clickCount, setClickCount] = useState(0);
  const [isHighlightActive, setIsHighlightActive] = useState(false);
  const [lastAction, setLastAction] = useState(
    "Ready. Click any button to observe live React state updates."
  );

  // State for storing validated Form submissions
  const [submissions, setSubmissions] = useState([]);

  const handleIncrement = () => {
    const next = clickCount + 1;
    setClickCount(next);
    setLastAction(`Primary button clicked — counter incremented to ${next}.`);
  };

  const handleToggleHighlight = () => {
    const next = !isHighlightActive;
    setIsHighlightActive(next);
    setClickCount((prev) => prev + 1);
    setLastAction(
      next
        ? "Secondary button enabled active highlight on the State Inspector."
        : "Secondary button disabled active highlight."
    );
  };

  const handleAddCard = () => {
    const count = cards.length + 1;
    const newCard = {
      id: Date.now(),
      category: "Dynamic State",
      title: `Practice Topic #${count}`,
      description:
        "Created dynamically by a Button click handler that appends a new object to the cards state array.",
    };
    setCards((prev) => [...prev, newCard]);
    setClickCount((prev) => prev + 1);
    setLastAction(`Added "Practice Topic #${count}" to the Reusable Cards module.`);
  };

  const handleReset = () => {
    setCards(INITIAL_CARDS);
    setClickCount(0);
    setIsHighlightActive(false);
    setLastAction("All playground states and cards reset to defaults.");
  };

  const handleFormSubmit = (entry) => {
    setSubmissions((prev) => [entry, ...prev]);
  };

  return (
    <div className="dash-app">
      {/* 1. Header Component (Props: brandName, subtitle, navLinks) */}
      <Header
        brandName="React Practice Studio"
        subtitle="Assignment Q2 • Components Lab"
        navLinks={NAV_LINKS}
      />

      <main className="dash-main container">
        {/* 2. Welcome & Live State Overview Banner */}
        <section id="home" className="dash-welcome">
          <div className="welcome-copy">
            <span className="module-pill">Educational Dashboard &bull; React Basics</span>
            <h1 className="welcome-title">
              Reusable Components, Props &amp; <code>useState</code> Playground
            </h1>
            <p className="welcome-text">
              This interactive single-page dashboard demonstrates five modular functional
              components—<strong>Header</strong>, <strong>Card</strong>, <strong>Button</strong>,{" "}
              <strong>Form</strong>, and <strong>Footer</strong>—connected through React props,
              state hooks, dynamic list rendering, and event handling.
            </p>
          </div>

          <aside className="stats-grid" aria-label="Live application metrics">
            <div className="stat-tile">
              <span className="stat-label">Components</span>
              <strong className="stat-value">5</strong>
            </div>
            <div className="stat-tile">
              <span className="stat-label">Active Cards</span>
              <strong className="stat-value">{cards.length}</strong>
            </div>
            <div className="stat-tile">
              <span className="stat-label">Button Clicks</span>
              <strong className="stat-value">{clickCount}</strong>
            </div>
            <div className="stat-tile">
              <span className="stat-label">Form Entries</span>
              <strong className="stat-value">{submissions.length}</strong>
            </div>
          </aside>
        </section>

        {/* 3. Reusable Card Components Module */}
        <section id="cards" className="dash-module">
          <div className="module-header">
            <div>
              <span className="module-kicker">Module 01 &bull; Props &amp; map()</span>
              <h2 className="module-title">Reusable Card Components</h2>
            </div>
            <p className="module-desc">
              Rendered dynamically from a state array using <code>cards.map()</code>, passing{" "}
              <code>category</code>, <code>title</code>, and <code>description</code> as props.
            </p>
          </div>

          <div className="dash-cards-grid">
            {cards.map((item, idx) => (
              <Card
                key={item.id}
                category={item.category}
                title={item.title}
                description={item.description}
                indexNumber={String(idx + 1).padStart(2, "0")}
              />
            ))}
          </div>
        </section>

        {/* 4. Button Variants & State Interactions Module */}
        <section id="buttons" className="dash-module">
          <div className="module-header">
            <div>
              <span className="module-kicker">Module 02 &bull; Variants, onClick &amp; useState</span>
              <h2 className="module-title">Button Variants &amp; State Inspector</h2>
            </div>
            <p className="module-desc">
              A single reusable <code>Button</code> component styled with <code>primary</code> and{" "}
              <code>secondary</code> variant props and custom <code>onClick</code> handlers.
            </p>
          </div>

          <div className="playground-grid">
            <div className="playground-controls">
              <h3 className="panel-heading">Trigger Actions</h3>
              <div className="button-group">
                <Button
                  text="Increment Counter"
                  variant="primary"
                  onClick={handleIncrement}
                />
                <Button
                  text={isHighlightActive ? "Disable Highlight" : "Toggle Highlight"}
                  variant="secondary"
                  onClick={handleToggleHighlight}
                />
                <Button
                  text="Add New Card"
                  variant="primary"
                  onClick={handleAddCard}
                />
                <Button
                  text="Reset Playground"
                  variant="secondary"
                  onClick={handleReset}
                />
              </div>
            </div>

            <div
              className={`state-inspector ${isHighlightActive ? "is-highlighted" : ""}`}
              aria-live="polite"
            >
              <div className="inspector-top">
                <h3 className="panel-heading">Live State Output</h3>
                <span className={`state-badge ${isHighlightActive ? "is-on" : ""}`}>
                  Highlight: {isHighlightActive ? "ON" : "OFF"}
                </span>
              </div>
              <div className="inspector-metrics">
                <div className="inspector-box">
                  <span>clickCount</span>
                  <strong>{clickCount}</strong>
                </div>
                <div className="inspector-box">
                  <span>cards.length</span>
                  <strong>{cards.length}</strong>
                </div>
              </div>
              <p className="inspector-log">{lastAction}</p>
            </div>
          </div>
        </section>

        {/* 5. Controlled Form Component Module */}
        <section id="contact" className="dash-module">
          <div className="module-header">
            <div>
              <span className="module-kicker">Module 03 &bull; Controlled Inputs &amp; onSubmit</span>
              <h2 className="module-title">Controlled Form &amp; Validation</h2>
            </div>
            <p className="module-desc">
              Each field is controlled via <code>useState</code>. Submitting calls{" "}
              <code>event.preventDefault()</code>, validates inputs, displays feedback, and clears
              the form.
            </p>
          </div>

          <div className="form-dashboard-grid">
            <div className="form-panel">
              <Form onFormSubmit={handleFormSubmit} />
            </div>

            <div className="submissions-panel">
              <h3 className="panel-heading">Submitted Messages ({submissions.length})</h3>
              {submissions.length === 0 ? (
                <p className="empty-state">
                  No submissions yet. Fill out and submit the form to see state update live here.
                </p>
              ) : (
                <ul className="submissions-feed">
                  {submissions.map((entry) => (
                    <li key={entry.id} className="feed-item">
                      <div className="feed-meta">
                        <strong>{entry.name}</strong>
                        <span>{entry.email}</span>
                      </div>
                      <p className="feed-msg">{entry.message}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* 6. Footer Component (Props: copyrightText, note) */}
      <Footer
        copyrightText={`© ${new Date().getFullYear()} Assignment Q2 — React Practice Studio`}
        note="Demonstrating Header, Footer, Card, Button & Form with Props and useState."
      />
    </div>
  );
}

export default App;
