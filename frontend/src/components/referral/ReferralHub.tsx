
import { useRef, useState } from "react";
import {
  Copy,
  Link2,
  Send,
  MessageSquare,
  Mail,
  Share2,
  Download,
  CheckCircle2,
  Smartphone,
  XCircle,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

function ReferralHub() {
  const referralCode = "RAJESH500";
  const referralLink = "https://bharatcommerce.in/ref/rajesh500";

  const [inviteContact, setInviteContact] = useState("");
  const [copied, setCopied] = useState("");
  const [inviteStatus, setInviteStatus] = useState("");
  const [inviteError, setInviteError] = useState("");

  const qrRef = useRef<HTMLDivElement>(null);

  const copyToClipboard = async (value: string, type: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(type);
      window.setTimeout(() => setCopied(""), 2000);
    } catch {
      alert("Unable to copy. Please copy manually.");
    }
  };

  // Handle mobile and email input
  const handleContactChange = (value: string) => {
    setInviteError("");
    setInviteStatus("");

    // Email mode
    if (/[a-zA-Z@._+-]/.test(value)) {
      setInviteContact(value);
      return;
    }

    // Mobile mode: digits only
    const digits = value.replace(/\D/g, "");

    // Optional +91 country code support
    const mobileDigits =
      digits.startsWith("91") && digits.length > 10
        ? digits.slice(2, 12)
        : digits.slice(0, 10);

    setInviteContact(mobileDigits);
  };

  // Validate and send invitation
  const sendInvite = () => {
    const contact = inviteContact.trim();

    setInviteStatus("");
    setInviteError("");

    if (!contact) {
      setInviteError("Please enter a mobile number or email address.");
      return;
    }

    // Detect email input
    const isEmailInput =
      contact.includes("@") || /[a-zA-Z]/.test(contact);

    // Email validation
    if (isEmailInput) {
      const emailRegex =
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

      if (!emailRegex.test(contact)) {
        setInviteError(
          "Invalid email address. Please enter a valid email."
        );
        return;
      }

      const message = `Join Bharat Commerce using my referral link: ${referralLink}`;

      window.location.href = `mailto:${contact}?subject=${encodeURIComponent(
        "Join Bharat Commerce"
      )}&body=${encodeURIComponent(message)}`;

      setInviteStatus(
        `Invitation prepared for ${contact}. Complete sending in your Mail app.`
      );

      setInviteContact("");
      return;
    }

    // Mobile number validation
    const phoneDigits = contact.replace(/\D/g, "");

    if (
      !/^\d{10}$/.test(phoneDigits) ||
      !/^[6-9]/.test(phoneDigits)
    ) {
      setInviteError(
        "Invalid mobile number. Enter a valid 10-digit Indian mobile number."
      );
      return;
    }

    const message = `Join Bharat Commerce using my referral link: ${referralLink}`;

    window.location.href = `sms:${phoneDigits}?body=${encodeURIComponent(
      message
    )}`;

    setInviteStatus(
      `Invitation prepared for ${phoneDigits}. Complete sending in your Messages app.`
    );

    setInviteContact("");
  };

  // Social sharing
  const shareLink = (platform: string) => {
    const message = `Join Bharat Commerce using my referral link: ${referralLink}`;
    const encodedMessage = encodeURIComponent(message);
    const encodedLink = encodeURIComponent(referralLink);

    const urls: Record<string, string> = {
      whatsapp: `https://wa.me/?text=${encodedMessage}`,
      telegram: `https://t.me/share/url?url=${encodedLink}&text=${encodeURIComponent(
        "Join Bharat Commerce!"
      )}`,
      email: `mailto:?subject=${encodeURIComponent(
        "Join Bharat Commerce"
      )}&body=${encodedMessage}`,
      sms: `sms:?body=${encodedMessage}`,
    };

    if (platform === "more") {
      if (navigator.share) {
        navigator
          .share({
            title: "Join Bharat Commerce",
            text: message,
            url: referralLink,
          })
          .catch(() => {});
      } else {
        copyToClipboard(referralLink, "link");
      }
      return;
    }

    window.open(urls[platform], "_blank");
  };

  // Download QR code
  const downloadQR = () => {
    const originalSvg = qrRef.current?.querySelector("svg");

    if (!originalSvg) return;

    const svg = originalSvg.cloneNode(true) as SVGSVGElement;
    const namespace = "http://www.w3.org/2000/svg";

    const outerCircle = document.createElementNS(namespace, "circle");
    outerCircle.setAttribute("cx", "77");
    outerCircle.setAttribute("cy", "77");
    outerCircle.setAttribute("r", "21");
    outerCircle.setAttribute("fill", "#FFFFFF");

    const innerCircle = document.createElementNS(namespace, "circle");
    innerCircle.setAttribute("cx", "77");
    innerCircle.setAttribute("cy", "77");
    innerCircle.setAttribute("r", "18");
    innerCircle.setAttribute("fill", "#082E79");

    const logoText = document.createElementNS(namespace, "text");
    logoText.setAttribute("x", "77");
    logoText.setAttribute("y", "82");
    logoText.setAttribute("text-anchor", "middle");
    logoText.setAttribute("font-family", "Arial, Helvetica, sans-serif");
    logoText.setAttribute("font-size", "13");
    logoText.setAttribute("font-weight", "700");
    logoText.setAttribute("fill", "#FFFFFF");
    logoText.textContent = "BC";

    svg.appendChild(outerCircle);
    svg.appendChild(innerCircle);
    svg.appendChild(logoText);

    const svgData = new XMLSerializer().serializeToString(svg);

    const blob = new Blob([svgData], {
      type: "image/svg+xml;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "bharat-commerce-referral-qr.svg";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <section className="referral-hub">
      {/* LEFT SECTION */}
      <div className="referral-hub-left">
        <div className="referral-hub-heading">
          <span className="referral-hub-eyebrow">
            PERSONALIZED REFERRAL HUB
          </span>

          <h2>Share Your Unique Credentials</h2>

          <p>
            Friends can enter your code during registration or click your
            direct referral link.
          </p>
        </div>

        {/* REFERRAL CODE AND LINK */}
        <div className="referral-credentials">
          <div className="referral-credential-box">
            <span className="referral-field-label">
              YOUR UNIQUE REFERRAL CODE
            </span>

            <div className="referral-credential-content">
              <strong className="referral-code">{referralCode}</strong>

              <button
                type="button"
                className="referral-copy-button"
                onClick={() => copyToClipboard(referralCode, "code")}
              >
                {copied === "code" ? (
                  <CheckCircle2 size={16} />
                ) : (
                  <Copy size={16} />
                )}
                {copied === "code" ? "Copied" : "Copy Code"}
              </button>
            </div>
          </div>

          <div className="referral-credential-box">
            <span className="referral-field-label">
              DIRECT REFERRAL LINK
            </span>

            <div className="referral-credential-content">
              <span className="referral-link-text">{referralLink}</span>

              <button
                type="button"
                className="referral-copy-link-button"
                onClick={() => copyToClipboard(referralLink, "link")}
              >
                {copied === "link" ? (
                  <CheckCircle2 size={15} />
                ) : (
                  <Link2 size={15} />
                )}
                {copied === "link" ? "Copied" : "Copy Link"}
              </button>
            </div>
          </div>
        </div>

        {/* INVITE SECTION */}
        <div className="referral-invite-section">
          <label htmlFor="referral-contact">
            Invite directly via Mobile or Email
          </label>

          <div className="referral-invite-input-row">
            <div className="referral-input-wrap">
              <Smartphone size={20} />

              <input
                id="referral-contact"
                type="text"
                value={inviteContact}
                onChange={(event) =>
                  handleContactChange(event.target.value)
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") sendInvite();
                }}
                placeholder="Enter mobile number or email address"
                autoComplete="email"
              />
            </div>

            <button
              type="button"
              className="referral-send-button"
              onClick={sendInvite}
            >
              <Send size={17} />
              Send Invite
            </button>
          </div>

          {/* ERROR MESSAGE */}
          {inviteError && (
            <div className="referral-invite-message error">
              <XCircle size={17} />
              <span>{inviteError}</span>
            </div>
          )}

          {/* SUCCESS MESSAGE */}
          {inviteStatus && (
            <div className="referral-invite-message success">
              <CheckCircle2 size={18} />
              <span>{inviteStatus}</span>
            </div>
          )}
        </div>

        {/* SOCIAL SHARE */}
        <div className="referral-social-section">
          <span className="referral-social-label">
            ONE-CLICK SOCIAL SHARE
          </span>

          <div className="referral-social-buttons">
            <button
              type="button"
              className="referral-social-button whatsapp"
              onClick={() => shareLink("whatsapp")}
            >
              <MessageSquare size={17} />
              WhatsApp
            </button>

            <button
              type="button"
              className="referral-social-button sms"
              onClick={() => shareLink("sms")}
            >
              <MessageSquare size={17} />
              SMS
            </button>

            <button
              type="button"
              className="referral-social-button email"
              onClick={() => shareLink("email")}
            >
              <Mail size={17} />
              Email
            </button>

            <button
              type="button"
              className="referral-social-button telegram"
              onClick={() => shareLink("telegram")}
            >
              <Send size={17} />
              Telegram
            </button>

            <button
              type="button"
              className="referral-social-button more"
              onClick={() => shareLink("more")}
            >
              <Share2 size={17} />
              More Options
            </button>
          </div>
        </div>
      </div>

      {/* QR CODE CARD */}
      <div className="referral-qr-card">
        <div className="referral-qr-heading">
          SCAN & JOIN DIRECTLY
        </div>

        <p className="referral-qr-description">
          Let friends scan this QR with Google Lens or Camera
        </p>

        <div className="referral-qr-image" ref={qrRef}>
          <div className="referral-qr-wrapper">
            <QRCodeSVG
              value={referralLink}
              size={154}
              level="H"
              includeMargin={false}
              bgColor="#FFFFFF"
              fgColor="#102D69"
            />

            <div className="referral-qr-center-logo">BC</div>
          </div>
        </div>

        <button
          type="button"
          className="referral-download-button"
          onClick={downloadQR}
        >
          <Download size={16} />
          Download QR (SVG)
        </button>

        <div className="referral-copy-success">
          <CheckCircle2 size={16} />
          <span>
            {copied === "link"
              ? "Link copied to clipboard!"
              : "Share your referral link with friends!"}
          </span>
        </div>
      </div>

      <style>{`
        .referral-hub {
          width: 100%;
          min-height: 350px;
          margin-top: 20px;
          padding: 36px;
          display: grid;
          grid-template-columns: minmax(0, 1fr) 400px;
          gap: 36px;
          box-sizing: border-box;
          background: #ffffff;
          border: 1px solid #e5e5eb;
          border-radius: 13px;
          box-shadow: 0 2px 5px rgba(15, 23, 42, 0.04);
          font-family: Arial, Helvetica, sans-serif;
        }

        .referral-hub-left { min-width: 0; }

        .referral-hub-eyebrow {
          display: block;
          margin-bottom: 7px;
          color: #e5a72e;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.6px;
        }

        .referral-hub-heading h2 {
          margin: 0 0 7px;
          color: #171923;
          font-size: 25px;
          font-weight: 700;
        }

        .referral-hub-heading p {
          margin: 0;
          color: #777777;
          font-size: 15px;
          line-height: 1.55;
        }

        .referral-credentials {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
          margin-top: 27px;
        }

        .referral-credential-box {
          min-width: 0;
          min-height: 102px;
          padding: 17px;
          box-sizing: border-box;
          background: #f0f2ff;
          border: 1px solid #cdd0dc;
          border-radius: 12px;
        }

        .referral-field-label {
          display: block;
          margin-bottom: 11px;
          color: #737987;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.35px;
        }

        .referral-credential-content {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          min-width: 0;
        }

        .referral-code {
          color: #102f70;
          font-size: 23px;
          letter-spacing: 2px;
          white-space: nowrap;
        }

        .referral-link-text {
          min-width: 0;
          overflow: hidden;
          color: #171923;
          font-size: 14px;
          white-space: nowrap;
          text-overflow: ellipsis;
        }

        .referral-copy-button,
        .referral-copy-link-button {
          min-height: 40px;
          padding: 0 13px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          flex-shrink: 0;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        .referral-copy-button {
          color: #ffffff;
          background: #082e79;
          border: 1px solid #082e79;
        }

        .referral-copy-link-button {
          color: #102f70;
          background: #ffffff;
          border: 1px solid #c9cbd4;
        }

        .referral-invite-section { margin-top: 32px; }

        .referral-invite-section label {
          display: block;
          margin-bottom: 11px;
          color: #252525;
          font-size: 15px;
          font-weight: 600;
        }

        .referral-invite-input-row {
          display: flex;
          gap: 12px;
        }

        .referral-input-wrap {
          height: 50px;
          flex: 1;
          min-width: 0;
          padding: 0 13px;
          display: flex;
          align-items: center;
          gap: 10px;
          border: 1px solid #c9cbd2;
          border-radius: 9px;
          color: #777777;
          box-sizing: border-box;
        }

        .referral-input-wrap:focus-within {
          border-color: #082e79;
          box-shadow: 0 0 0 3px rgba(8, 46, 121, 0.08);
        }

        .referral-input-wrap input {
          width: 100%;
          min-width: 0;
          border: none;
          outline: none;
          background: transparent;
          color: #252525;
          font-size: 15px;
        }

        .referral-input-wrap input::placeholder {
          color: #888888;
        }

        .referral-send-button {
          height: 50px;
          min-width: 165px;
          padding: 0 17px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          border: 1px solid #082e79;
          border-radius: 9px;
          background: #082e79;
          color: #ffffff;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s ease;
        }

        .referral-send-button:hover { background: #061f58; }

        .referral-invite-message {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          margin-top: 12px;
          padding: 12px 14px;
          border-radius: 8px;
          font-size: 13px;
          line-height: 1.5;
        }

        .referral-invite-message.success {
          color: #187d49;
          background: #effbf4;
          border: 1px solid #43b879;
        }

        .referral-invite-message.error {
          color: #b42318;
          background: #fff2f0;
          border: 1px solid #f2b8b5;
        }

        .referral-invite-message svg {
          flex-shrink: 0;
          margin-top: 1px;
        }

        .referral-social-section { margin-top: 26px; }

        .referral-social-label {
          display: block;
          margin-bottom: 13px;
          color: #777777;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.4px;
        }

        .referral-social-buttons {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
        }

        .referral-social-button {
          min-height: 44px;
          padding: 0 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border-radius: 9px;
          font-size: 14px;
          cursor: pointer;
        }

        .referral-social-button.whatsapp {
          color: #ffffff;
          background: #20c96b;
          border: 1px solid #20c96b;
        }

        .referral-social-button.sms,
        .referral-social-button.email {
          color: #202535;
          background: #eef0ff;
          border: 1px solid #cdd0dc;
        }

        .referral-social-button.telegram {
          color: #ffffff;
          background: #269dc7;
          border: 1px solid #269dc7;
        }

        .referral-social-button.more {
          color: #444b5b;
          background: #f0f1fa;
          border: 1px solid #cdd0dc;
          border-radius: 25px;
        }

        .referral-qr-card {
          min-width: 0;
          padding: 27px 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
          box-sizing: border-box;
          background: #f0f2ff;
          border: 1px solid #cdd0dc;
          border-radius: 13px;
          text-align: center;
        }

        .referral-qr-heading {
          color: #737987;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.5px;
        }

        .referral-qr-description {
          margin: 10px 0 18px;
          color: #444b5b;
          font-size: 14px;
          line-height: 1.5;
        }

        .referral-qr-image {
          width: 196px;
          height: 196px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #ffffff;
          border: 1px solid #cdd0dc;
          border-radius: 13px;
        }

        .referral-qr-wrapper {
          position: relative;
          width: 154px;
          height: 154px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .referral-qr-wrapper svg {
          display: block;
          width: 154px;
          height: 154px;
        }

        .referral-qr-center-logo {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 36px;
          height: 36px;
          transform: translate(-50%, -50%);
          display: flex;
          align-items: center;
          justify-content: center;
          border: 3px solid #ffffff;
          border-radius: 50%;
          background: #082e79;
          color: #ffffff;
          font-size: 13px;
          font-weight: 700;
          box-sizing: border-box;
          z-index: 2;
        }

        .referral-download-button {
          min-height: 42px;
          margin-top: 17px;
          padding: 0 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          border: 1px solid #cdd0dc;
          border-radius: 9px;
          background: #ffffff;
          color: #102f70;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }

        .referral-copy-success {
          width: 100%;
          min-height: 40px;
          margin-top: 16px;
          padding: 0 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          box-sizing: border-box;
          border: 1px solid #43b879;
          border-radius: 8px;
          background: #effbf4;
          color: #187d49;
          font-size: 13px;
        }

        @media (max-width: 1100px) {
          .referral-hub {
            grid-template-columns: minmax(0, 1fr) 320px;
            gap: 20px;
            padding: 25px;
          }

          .referral-credentials { grid-template-columns: 1fr; }
        }

        @media (max-width: 768px) {
          .referral-hub {
            grid-template-columns: 1fr;
            padding: 20px;
            gap: 25px;
          }

          .referral-hub-heading h2 { font-size: 22px; }

          .referral-credentials {
            grid-template-columns: 1fr;
            margin-top: 20px;
          }

          .referral-invite-section { margin-top: 25px; }

          .referral-invite-input-row { flex-direction: column; }

          .referral-send-button { width: 100%; }

          .referral-social-buttons { gap: 8px; }

          .referral-social-button {
            padding: 0 10px;
            font-size: 13px;
          }

          .referral-qr-card { width: 100%; }
        }
      `}</style>
    </section>
  );
}

export default ReferralHub;
