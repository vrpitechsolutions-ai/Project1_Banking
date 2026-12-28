
import { useState } from "react";
import type { RecommendedPlan } from "./RecommendedPlans";

type PaymentMethod = "wallet" | "upi";

type OrderSummaryProps = {
  selectedPlan: RecommendedPlan;
  subscriber: string;
  promo: string;
};

export default function OrderSummary({
  selectedPlan,
  subscriber,
  promo,
}: OrderSummaryProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("wallet");
  const [paymentMessage, setPaymentMessage] = useState("");
  const baseAmount = Number(selectedPlan.price.replace(/[^\d]/g, ""));
  const promoApplied = promo.trim().toUpperCase() === "BHARAT100";
  const discount = promoApplied ? Math.min(50, baseAmount) : 0;
  const total = baseAmount - discount;
  const formatPrice = (amount: number) =>
    `₹${amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;

  return (
    <aside className="checkout" id="checkout">

      <div className="checkout-title">
        <div>
          <small>STEP 2 OF 2:</small>
          <h2>Order Summary & Checkout</h2>
        </div>
        <span>🔒</span>
      </div>

      <div className="order-item">
        <b>{selectedPlan.summaryTitle}</b>
        <p>Order type: {selectedPlan.orderType}</p>
        {selectedPlan.orderType === "Mobile recharge" && (
          <p>
            Mobile: +91 {subscriber.replace(/\D/g, "").replace(/^(\d{5})(\d+)/, "$1 $2")} (Rajesh Sharma)
          </p>
        )}
        <p>{selectedPlan.summaryDetails}</p>
      </div>

      <div className="price-lines">
        <div>
          <span>Base Plan Amount</span>
          <b>{formatPrice(baseAmount)}</b>
        </div>

        <div>
          <span>Platform Convenience Fee</span>
          <b className="green">FREE (₹0.00)</b>
        </div>

        <div>
          <span>Coupon Discount {promoApplied ? "(BHARAT100)" : ""}</span>
          <b className="green">-{formatPrice(discount)}</b>
        </div>

        <small>Applicable GST (18% inclusive) - Included</small>
      </div>

      <div className="total">
        <b>Net Payable Amount</b>
        <strong>{formatPrice(total)}</strong>
        <small>You saved {formatPrice(discount)} on this order</small>
      </div>

      <h4>Select Fast Payment Mode</h4>

      <label className={`pay-option ${paymentMethod === "wallet" ? "selected-pay" : ""}`}>
        <input
          type="radio"
          name="payment-method"
          value="wallet"
          checked={paymentMethod === "wallet"}
          onChange={() => setPaymentMethod("wallet")}
        />
        <div>
          <b>Bharat Commerce Wallet</b>
          <small>Available Balance: ₹12,450.00</small>
        </div>
        <em>1-Click Pay</em>
      </label>

      <label className={`pay-option ${paymentMethod === "upi" ? "selected-pay" : ""}`}>
        <input
          type="radio"
          name="payment-method"
          value="upi"
          checked={paymentMethod === "upi"}
          onChange={() => setPaymentMethod("upi")}
        />
        <div>
          <b>Instant UPI / RuPay</b>
          <small>GPay, PhonePe, Paytm, Any Bank UPI</small>
        </div>
      </label>

      <button
        className="pay-button"
        type="button"
        onClick={() =>
          setPaymentMessage(
            `Demo only: ${paymentMethod === "wallet" ? "wallet" : "UPI"} payment was not processed.`
          )
        }
      >
        🔒 Proceed to Pay {formatPrice(total)}
      </button>
      {paymentMessage && <p className="payment-message" role="status">{paymentMessage}</p>}

      <div className="secure-note">
        Instant 30-sec recharge confirmation or 100% auto-refund.
      </div>
      <p className="encrypted-note">
        Encrypted with 256-bit bank grade security • RBI PPI Licensed
      </p>

      <p className="plan-assistance">
        Need assistance with your plan? <a href="#footer">Chat with Bharat Mitra</a>
      </p>

    </aside>
  );
}
