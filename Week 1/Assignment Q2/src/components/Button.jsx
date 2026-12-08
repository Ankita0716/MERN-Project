/**
 * Button Component
 * Reusable button supporting "primary" and "secondary" variants via props.
 */
function Button({
  text,
  variant = "primary",
  onClick,
  type = "button",
  disabled = false,
}) {
  const variantClass = variant === "secondary" ? "btn-secondary" : "btn-primary";

  return (
    <button
      type={type}
      className={`btn ${variantClass}`}
      onClick={onClick}
      disabled={disabled}
    >
      {text}
    </button>
  );
}

export default Button;
