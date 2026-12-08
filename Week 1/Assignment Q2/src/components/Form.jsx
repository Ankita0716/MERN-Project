import { useState } from "react";
import Button from "./Button";

/**
 * Form Component
 * Demonstrates controlled inputs using React useState, basic validation,
 * and handling submission without refreshing the page.
 */
function Form({ onFormSubmit }) {
  // Controlled input states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  // Feedback message states
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = (event) => {
    // Prevent default browser form submission / page reload
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Basic input validation
    if (!trimmedName) {
      setErrorMessage("Please enter your name.");
      return;
    }

    if (!emailPattern.test(trimmedEmail)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    if (trimmedMessage.length < 5) {
      setErrorMessage("Please enter a message with at least 5 characters.");
      return;
    }

    // Notify parent component if a callback prop was provided
    if (onFormSubmit) {
      onFormSubmit({
        id: Date.now(),
        name: trimmedName,
        email: trimmedEmail,
        message: trimmedMessage,
      });
    }

    // Show confirmation and reset controlled inputs
    setSuccessMessage(`Thank you, ${trimmedName}! Your message has been submitted.`);
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate>
      <div className="form-group">
        <label htmlFor="name">Name</label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your name"
        />
      </div>

      <div className="form-group">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </div>

      <div className="form-group">
        <label htmlFor="message">Message</label>
        <textarea
          id="message"
          rows="4"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Write your message here..."
        />
      </div>

      {errorMessage && (
        <p className="form-feedback form-feedback--error" role="alert">
          {errorMessage}
        </p>
      )}

      {successMessage && (
        <p className="form-feedback form-feedback--success" role="status">
          {successMessage}
        </p>
      )}

      <div className="form-actions">
        <Button text="Submit Message" variant="primary" type="submit" />
      </div>
    </form>
  );
}

export default Form;
