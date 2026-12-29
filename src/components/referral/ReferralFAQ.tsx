
import { useState } from "react";
import { ChevronDown, FileText } from "lucide-react";

const faqItems = [
  {
    question:
      "Who is eligible to participate in the Bharat Commerce Referral Program?",
    answer:
      "Every registered user with a verified Indian mobile number (+91) and an active Bharat Commerce account can participate. There are no minimum spending restrictions required to generate and share your referral link.",
  },
  {
    question: "When do I receive my referral payout?",
    answer:
      "Your referral reward becomes eligible after your invited friend completes their first verified purchase or service booking. Once the transaction is verified and the applicable conditions are met, the reward will be credited to your Bharat Commerce wallet.",
  },
  {
    question: "Can I transfer earnings directly to my Bank via UPI?",
    answer:
      "Yes. Eligible referral earnings can be transferred to your linked bank account through supported UPI payout options, subject to verification and applicable payout terms.",
  },
  {
    question: "Is there a limit on how many friends I can refer?",
    answer:
      "No. You can invite as many friends as you like. There is no fixed limit on the number of referrals you can generate under the Bharat Commerce Referral Program.",
  },
];

function ReferralFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const handleToggle = (index: number) => {
    setOpenIndex((current) => (current === index ? null : index));
  };

  return (
    <>
      <style>{`
        .referral-faq-section {
          width: 100%;
          box-sizing: border-box;
          margin-top: 22px;
          padding: 29px 30px 26px;
          background: #ffffff;
          border: 1px solid #e7e7ed;
          border-radius: 12px;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.035);
        }

        .referral-faq-header {
          text-align: center;
          margin-bottom: 26px;
        }

        .referral-faq-eyebrow {
          margin: 0 0 7px;
          color: #092c70;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.5px;
        }

        .referral-faq-title {
          margin: 0 0 5px;
          color: #202431;
          font-size: 19px;
          font-weight: 700;
        }

        .referral-faq-subtitle {
          margin: 0;
          color: #858585;
          font-size: 12px;
          line-height: 1.5;
        }

        .referral-faq-list {
          width: 100%;
          max-width: 625px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 9px;
        }

        .referral-faq-item {
          width: 100%;
          box-sizing: border-box;
          overflow: hidden;
          border: 1px solid #d5d5d5;
          border-radius: 9px;
          background: #ffffff;
          transition: border-color 0.2s ease;
        }

        .referral-faq-item.open {
          border-color: #c9c9c9;
        }

        .referral-faq-question {
          width: 100%;
          min-height: 42px;
          padding: 11px 13px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          border: none;
          background: transparent;
          color: #202431;
          text-align: left;
          font-family: inherit;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .referral-faq-question-text {
          flex: 1;
        }

        .referral-faq-chevron {
          width: 15px;
          height: 15px;
          flex-shrink: 0;
          color: #737373;
          transition: transform 0.2s ease;
        }

        .referral-faq-item.open .referral-faq-chevron {
          transform: rotate(180deg);
        }

        .referral-faq-answer {
          padding: 0 13px 12px;
          color: #858585;
          font-size: 10px;
          line-height: 1.65;
        }

        .referral-faq-answer p {
          margin: 0;
        }

        .referral-faq-terms {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          margin-top: 23px;
        }

        .referral-faq-terms a {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          color: #092c70;
          font-size: 10px;
          font-weight: 600;
          text-decoration: none;
        }

        .referral-faq-terms a:hover {
          text-decoration: underline;
        }

        .referral-faq-terms svg {
          width: 12px;
          height: 12px;
          flex-shrink: 0;
        }

        @media (max-width: 600px) {
          .referral-faq-section {
            padding: 24px 13px;
          }

          .referral-faq-header {
            margin-bottom: 20px;
          }

          .referral-faq-title {
            font-size: 18px;
          }

          .referral-faq-subtitle {
            font-size: 11px;
          }

          .referral-faq-question {
            font-size: 11px;
            padding: 12px 10px;
          }

          .referral-faq-answer {
            padding: 0 10px 12px;
          }

          .referral-faq-terms {
            text-align: center;
          }

          .referral-faq-terms a {
            font-size: 9px;
          }
        }
      `}</style>

      <section className="referral-faq-section">
        {/* HEADER */}
        <div className="referral-faq-header">
          <p className="referral-faq-eyebrow">
            GOT QUESTIONS?
          </p>

          <h2 className="referral-faq-title">
            Frequently Asked Questions
          </h2>

          <p className="referral-faq-subtitle">
            Everything you need to know about rewards, payouts, and eligibility.
          </p>
        </div>

        {/* FAQ ACCORDION */}
        <div className="referral-faq-list">
          {faqItems.map((item, index) => {
            const isOpen = openIndex === index;

            return (
              <div
                className={`referral-faq-item ${
                  isOpen ? "open" : ""
                }`}
                key={index}
              >
                <button
                  type="button"
                  className="referral-faq-question"
                  onClick={() => handleToggle(index)}
                  aria-expanded={isOpen}
                  aria-controls={`referral-faq-answer-${index}`}
                >
                  <span className="referral-faq-question-text">
                    {item.question}
                  </span>

                  <ChevronDown className="referral-faq-chevron" />
                </button>

                {isOpen && (
                  <div
                    className="referral-faq-answer"
                    id={`referral-faq-answer-${index}`}
                  >
                    <p>{item.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* TERMS AND CONDITIONS */}
        <div className="referral-faq-terms">
          <a
            href="/documents/referral-terms-and-conditions.pdf"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FileText />
            View Complete Referral Terms &amp; Conditions (PDF / Policy)
          </a>
        </div>
      </section>
    </>
  );
}

export default ReferralFAQ;
