
import { Landmark } from "lucide-react";

export default function Footer() {
  return (
    <footer className="footer" id="footer">

      <div className="footer-inner">

        <div className="footer-about">
          <div className="footer-brand">
            <span><Landmark size={12} aria-hidden="true" /></span>
            <b>Bharat Commerce & Pay</b>
          </div>

          <p>
            Institutional reliability, doorstep convenience,
            and secure payment systems for 1.4 billion citizens
            across metros and emerging digital districts.
          </p>

          <small>
            GSTIN: 07AAAAA0000A1Z5 • BBPS Agent ID: BBPS-DL-984412
          </small>
        </div>

        <div>
          <h4>Digital Offerings</h4>
          <a href="#services">E-Commerce & E-Kart</a>
          <a href="#checkout">Lending & Credit Lines</a>
          <a href="#recharge">UPI & RuPay Payments</a>
          <a href="#services">Insurance & Investments</a>
        </div>

        <div>
          <h4>Customer Helpline</h4>
          <a href="tel:18001234567">24x7 Pan-India Toll Free: 1800-123-4567</a>
          <a href="#checkout">Track Service Ticket</a>
          <a href="#recharge">DTH & Mobile Dispute Redressal</a>
          <a href="#footer">Whistleblower Policy</a>
        </div>

        <div>
          <h4>Governance & Trust</h4>
          <a href="#footer">Security & RBI Compliance</a>
          <a href="#footer">Terms of Service</a>
          <a href="#footer">Privacy Policy</a>
          <a href="tel:18001234567">Grievance Officer Contact</a>
        </div>

      </div>

      <div className="copyright">
        <span>
          © 2025 Bharat Commerce & Pay. All rights reserved. Licensed by RBI as
          an Authorized Payment System Operator & Certified Financial Services
          Partner.
        </span>

        <b>● All Systems Operational</b>

        <span>ISO 27001 Certified</span>
      </div>

    </footer>
  );
}
