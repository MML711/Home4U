import { formatAmount } from "../../lib/format";

// "$2,650 / month": the amount stands out, "/ month" doesn't. Reads the
// same as formatPrice.
function Price({ price, type, className = "price" }) {
  return (
    <p className={className}>
      {formatAmount(price)}
      {type === "rent" && <span className="per"> / month</span>}
    </p>
  );
}

export default Price;
