
import { useMemo, useState } from "react";
import {
  Search,
  Trophy,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

type ReferralStatus = "Rewarded" | "Pending Order" | "Invite Sent";

type Referral = {
  name: string;
  phone: string;
  joinedDate: string;
  activity: string;
  status: ReferralStatus;
  reward: string;
  orderId: string;
};

const referrals: Referral[] = [
  {
    name: "Amit K******",
    phone: "+91 98*** 12345",
    joinedDate: "24 Oct 2024",
    activity: "Order: boAt Airdopes 141",
    status: "Rewarded",
    reward: "₹250 Credited",
    orderId: "ORD1001",
  },
  {
    name: "Pooja S******",
    phone: "+91 88*** 67890",
    joinedDate: "23 Oct 2024",
    activity: "Service: AC Deep Clean",
    status: "Rewarded",
    reward: "₹250 Credited",
    orderId: "ORD1002",
  },
  {
    name: "Manish T******",
    phone: "+91 97*** 44321",
    joinedDate: "22 Oct 2024",
    activity: "Cart Created (Awaiting Order)",
    status: "Pending Order",
    reward: "₹250 Pending",
    orderId: "ORD1003",
  },
  {
    name: "Neha G******",
    phone: "+91 91*** 99012",
    joinedDate: "21 Oct 2024",
    activity: "Order: Prestige Cooktop",
    status: "Rewarded",
    reward: "₹250 Credited",
    orderId: "ORD1004",
  },
  {
    name: "Suresh B******",
    phone: "+91 70*** 55671",
    joinedDate: "20 Oct 2024",
    activity: "Link Clicked / Registered",
    status: "Invite Sent",
    reward: "₹250 Pending",
    orderId: "ORD1005",
  },
  {
    name: "Ravi K******",
    phone: "+91 90*** 34567",
    joinedDate: "19 Oct 2024",
    activity: "Order: Samsung Smart TV",
    status: "Rewarded",
    reward: "₹250 Credited",
    orderId: "ORD1006",
  },
  {
    name: "Priya M******",
    phone: "+91 86*** 23456",
    joinedDate: "18 Oct 2024",
    activity: "Link Clicked / Registered",
    status: "Invite Sent",
    reward: "₹250 Pending",
    orderId: "ORD1007",
  },
  {
    name: "Kiran R******",
    phone: "+91 99*** 45678",
    joinedDate: "17 Oct 2024",
    activity: "Service: Home Cleaning",
    status: "Rewarded",
    reward: "₹250 Credited",
    orderId: "ORD1008",
  },
  {
    name: "Deepa N******",
    phone: "+91 87*** 56789",
    joinedDate: "16 Oct 2024",
    activity: "Cart Created (Awaiting Order)",
    status: "Pending Order",
    reward: "₹250 Pending",
    orderId: "ORD1009",
  },
  {
    name: "Arjun P******",
    phone: "+91 96*** 67890",
    joinedDate: "15 Oct 2024",
    activity: "Order: Laptop Accessories",
    status: "Rewarded",
    reward: "₹250 Credited",
    orderId: "ORD1010",
  },
];

const topReferrers = [
  {
    rank: 1,
    name: "Vikram M.",
    city: "New Delhi",
    referrals: 84,
    earned: "₹21,000",
  },
  {
    rank: 2,
    name: "Sunita R.",
    city: "Bengaluru",
    referrals: 62,
    earned: "₹15,500",
  },
  {
    rank: 3,
    name: "Karthik N.",
    city: "Hyderabad",
    referrals: 54,
    earned: "₹13,500",
  },
];

function ReferralActivity() {
  const [activeFilter, setActiveFilter] = useState<
    "All" | "Rewarded" | "Pending"
  >("All");

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 5;

  const filteredReferrals = useMemo(() => {
    return referrals.filter((referral) => {
      const matchesFilter =
        activeFilter === "All" ||
        (activeFilter === "Rewarded" &&
          referral.status === "Rewarded") ||
        (activeFilter === "Pending" &&
          referral.status !== "Rewarded");

      const searchText = search.toLowerCase();

      const matchesSearch =
        referral.name.toLowerCase().includes(searchText) ||
        referral.phone.toLowerCase().includes(searchText) ||
        referral.orderId.toLowerCase().includes(searchText) ||
        referral.activity.toLowerCase().includes(searchText);

      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, search]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredReferrals.length / itemsPerPage)
  );

  const pageReferrals = filteredReferrals.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const rewardedCount = 18;
  const pendingCount = 6;

  const handleFilter = (
    filter: "All" | "Rewarded" | "Pending"
  ) => {
    setActiveFilter(filter);
    setCurrentPage(1);
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  return (
    <>
      <style>{`
        .referral-activity-layout {
          display: grid;
          grid-template-columns: minmax(0, 2fr) minmax(300px, .95fr);
          gap: 24px;
          align-items: start;
          width: 100%;
          margin-top: 22px;
        }

        .referral-activity-panel,
        .referral-leaderboard-panel {
          min-width: 0;
          background: #ffffff;
          border: 1px solid #e5e5eb;
          border-radius: 12px;
          box-shadow: 0 1px 3px rgba(15,23,42,.04);
        }

        .referral-activity-panel {
          padding: 18px 18px 15px;
        }

        .referral-activity-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 15px;
        }

        .referral-activity-title {
          margin: 0 0 3px;
          color: #202431;
          font-size: 16px;
          font-weight: 700;
        }

        .referral-activity-subtitle {
          margin: 0;
          color: #929292;
          font-size: 11px;
        }

        .referral-filter-tabs {
          display: flex;
          align-items: center;
          gap: 3px;
          padding: 3px;
          border: 1px solid #d9dce8;
          border-radius: 8px;
          background: #f8f8fc;
        }

        .referral-filter-button {
          padding: 6px 11px;
          border: none;
          border-radius: 6px;
          background: transparent;
          color: #666b79;
          font-size: 10px;
          white-space: nowrap;
          cursor: pointer;
        }

        .referral-filter-button.active {
          color: #ffffff;
          background: #092c70;
          font-weight: 700;
        }

        .referral-activity-search {
          height: 37px;
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 0 11px;
          margin-bottom: 14px;
          border: 1px solid #d8d8df;
          border-radius: 8px;
          color: #888;
        }

        .referral-activity-search input {
          width: 100%;
          min-width: 0;
          border: none;
          outline: none;
          background: transparent;
          color: #252525;
          font-size: 11px;
        }

        .referral-activity-table-wrap {
          width: 100%;
          overflow-x: auto;
        }

        .referral-activity-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          white-space: nowrap;
        }

        .referral-activity-table th {
          padding: 10px 9px;
          color: #747783;
          background: #f7f7fa;
          border-bottom: 1px solid #e0e0e5;
          font-size: 10px;
          font-weight: 600;
        }

        .referral-activity-table td {
          padding: 11px 9px;
          border-bottom: 1px solid #e9e9ed;
          color: #3f414a;
          font-size: 10px;
          vertical-align: middle;
        }

        .referral-friend-name {
          display: block;
          margin-bottom: 3px;
          color: #242630;
          font-size: 11px;
          font-weight: 600;
        }

        .referral-friend-phone {
          display: block;
          color: #8a8a8a;
          font-size: 9px;
        }

        .referral-status {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 3px 8px;
          border: 1px solid transparent;
          border-radius: 14px;
          font-size: 9px;
          font-weight: 600;
        }

        .referral-status::before {
          content: "";
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: currentColor;
        }

        .referral-status.rewarded {
          color: #15945a;
          background: #effbf5;
          border-color: #c6ead6;
        }

        .referral-status.pending-order {
          color: #8b6500;
          background: #fff9e8;
          border-color: #e9dfb9;
        }

        .referral-status.invite-sent {
          color: #46506e;
          background: #f0f1fa;
          border-color: #d9dcec;
        }

        .referral-reward-credited {
          color: #16834c !important;
          font-weight: 700;
        }

        .referral-reward-pending {
          color: #777 !important;
        }

        .referral-activity-pagination {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding-top: 10px;
        }

        .referral-pagination-info {
          color: #888;
          font-size: 10px;
        }

        .referral-pagination-actions {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .referral-page-button {
          min-width: 25px;
          height: 25px;
          padding: 0 7px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #dcdce2;
          border-radius: 5px;
          background: #ffffff;
          color: #333;
          font-size: 10px;
          cursor: pointer;
        }

        .referral-page-button.active {
          color: #ffffff;
          background: #092c70;
          border-color: #092c70;
          font-weight: 700;
        }

        .referral-page-button:disabled {
          opacity: .45;
          cursor: not-allowed;
        }

        /* TOP REFERRERS */
        .referral-leaderboard-panel {
          width: 100%;
          min-width: 0;
          padding: 18px 17px;
          box-sizing: border-box;
          background: #ffffff;
          border: 1px solid #e5e5eb;
          border-radius: 12px;
        }

        .referral-leaderboard-eyebrow {
          display: flex;
          align-items: center;
          gap: 5px;
          margin: 0 0 3px;
          color: #d79a16;
          font-size: 10px;
          font-weight: 800;
        }

        .referral-leaderboard-title-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          margin-bottom: 15px;
        }

        .referral-leaderboard-title {
          margin: 0;
          color: #202431;
          font-size: 15px;
          font-weight: 700;
          white-space: nowrap;
        }

        .referral-pan-india {
          padding: 3px 7px;
          color: #66718a;
          background: #eff1fa;
          border-radius: 4px;
          font-size: 9px;
          white-space: nowrap;
        }

        .referral-leader-list {
          display: flex;
          flex-direction: column;
          gap: 9px;
        }

        .referral-leader-card {
          width: 100%;
          min-height: 53px;
          padding: 8px 9px;
          display: flex;
          align-items: center;
          gap: 9px;
          box-sizing: border-box;
          border: 1px solid #d9dce7;
          border-radius: 10px;
          background: linear-gradient(110deg, #f8f9ff, #f0f1fb);
        }

        .referral-leader-card.current-user {
          min-height: 55px;
          border: 2px solid #092c70;
          background: #f7f8ff;
        }

        .referral-leader-rank {
          width: 23px;
          height: 23px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: #e4e8f0;
          color: #263347;
          font-size: 10px;
          font-weight: 700;
        }

        .referral-leader-card:nth-child(1) .referral-leader-rank {
          color: #755000;
          background: #ffc928;
        }

        .referral-leader-card:nth-child(2) .referral-leader-rank {
          background: #dce2ea;
        }

        .referral-leader-card:nth-child(3) .referral-leader-rank {
          color: #80401f;
          background: #f0d3bd;
        }

        .referral-leader-card.current-user .referral-leader-rank {
          width: 25px;
          height: 25px;
          color: #ffffff;
          background: #092c70;
          font-size: 10px;
        }

        .referral-leader-details {
          min-width: 0;
          flex: 1;
        }

        .referral-leader-name {
          margin: 0 0 3px;
          color: #292c37;
          font-size: 10px;
          font-weight: 700;
          white-space: nowrap;
        }

        .referral-leader-city {
          margin: 0;
          color: #888;
          font-size: 9px;
          white-space: nowrap;
        }

        .referral-you-badge {
          display: inline-block;
          padding: 2px 5px;
          margin-left: 2px;
          border-radius: 4px;
          color: #ffffff;
          background: #092c70;
          font-size: 8px;
          font-weight: 700;
          vertical-align: middle;
        }

        .referral-leader-stats {
          flex-shrink: 0;
          text-align: right;
        }

        .referral-leader-count {
          margin: 0 0 3px;
          color: #092c70;
          font-size: 10px;
          font-weight: 700;
          white-space: nowrap;
        }

        .referral-leader-earned {
          margin: 0;
          color: #16834c;
          font-size: 9px;
          font-weight: 600;
          white-space: nowrap;
        }

        /* EXACT FOOTER LAYOUT */
        .referral-leaderboard-footer {
          margin-top: 14px;
          padding: 12px 8px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 2px;
          border-radius: 8px;
          background: #f1f2fc;
          color: #85899b;
          font-size: 10px;
          line-height: 1.5;
          text-align: center;
        }

        .referral-leaderboard-footer .footer-first-line {
          display: block;
          white-space: nowrap;
        }

        .referral-leaderboard-footer .footer-amount {
          color: #34394b;
          font-weight: 750;
        }

        .referral-leaderboard-footer .footer-voucher {
          display: block;
          color: #34394b;
          font-weight: 750;
        }

        @media (max-width: 1100px) {
          .referral-activity-layout {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 600px) {
          .referral-activity-panel {
            padding: 13px 10px;
          }

          .referral-activity-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .referral-filter-tabs {
            width: 100%;
            justify-content: space-between;
          }

          .referral-filter-button {
            flex: 1;
          }

          .referral-activity-pagination {
            align-items: flex-start;
            flex-direction: column;
          }

          .referral-pagination-actions {
            width: 100%;
            justify-content: flex-end;
          }

          .referral-leaderboard-panel {
            padding: 18px 12px;
          }

          .referral-leaderboard-title {
            font-size: 14px;
          }
        }
      `}</style>

      <section className="referral-activity-layout">

        {/* LEFT: REFERRAL ACTIVITY TRACKER */}
        <div className="referral-activity-panel">
          <div className="referral-activity-header">
            <div>
              <h2 className="referral-activity-title">
                Referral Activity Tracker
              </h2>

              <p className="referral-activity-subtitle">
                Real-time status of your invited contacts across India
              </p>
            </div>

            <div className="referral-filter-tabs">
              <button
                type="button"
                className={`referral-filter-button ${
                  activeFilter === "All" ? "active" : ""
                }`}
                onClick={() => handleFilter("All")}
              >
                All (24)
              </button>

              <button
                type="button"
                className={`referral-filter-button ${
                  activeFilter === "Rewarded" ? "active" : ""
                }`}
                onClick={() => handleFilter("Rewarded")}
              >
                Rewarded ({rewardedCount})
              </button>

              <button
                type="button"
                className={`referral-filter-button ${
                  activeFilter === "Pending" ? "active" : ""
                }`}
                onClick={() => handleFilter("Pending")}
              >
                Pending ({pendingCount})
              </button>
            </div>
          </div>

          {/* SEARCH */}
          <div className="referral-activity-search">
            <Search size={15} />

            <input
              type="text"
              placeholder="Search by name, phone or order ID..."
              value={search}
              onChange={(event) => handleSearch(event.target.value)}
            />
          </div>

          {/* ACTIVITY TABLE */}
          <div className="referral-activity-table-wrap">
            <table className="referral-activity-table">
              <thead>
                <tr>
                  <th>Friend Details</th>
                  <th>Joined Date</th>
                  <th>First Activity</th>
                  <th>Status</th>
                  <th>Reward</th>
                </tr>
              </thead>

              <tbody>
                {pageReferrals.map((referral) => {
                  const statusClass =
                    referral.status === "Rewarded"
                      ? "rewarded"
                      : referral.status === "Pending Order"
                        ? "pending-order"
                        : "invite-sent";

                  return (
                    <tr key={referral.orderId}>
                      <td>
                        <span className="referral-friend-name">
                          {referral.name}
                        </span>

                        <span className="referral-friend-phone">
                          {referral.phone}
                        </span>
                      </td>

                      <td>{referral.joinedDate}</td>

                      <td>{referral.activity}</td>

                      <td>
                        <span
                          className={`referral-status ${statusClass}`}
                        >
                          {referral.status}
                        </span>
                      </td>

                      <td
                        className={
                          referral.status === "Rewarded"
                            ? "referral-reward-credited"
                            : "referral-reward-pending"
                        }
                      >
                        {referral.reward}
                      </td>
                    </tr>
                  );
                })}

                {pageReferrals.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      style={{
                        textAlign: "center",
                        padding: 25,
                      }}
                    >
                      No referral records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          <div className="referral-activity-pagination">
            <span className="referral-pagination-info">
              Showing{" "}
              {filteredReferrals.length === 0
                ? 0
                : (currentPage - 1) * itemsPerPage + 1}
              –
              {Math.min(
                currentPage * itemsPerPage,
                filteredReferrals.length
              )}{" "}
              of {filteredReferrals.length} referrals
            </span>

            <div className="referral-pagination-actions">
              <button
                type="button"
                className="referral-page-button"
                disabled={currentPage === 1}
                onClick={() =>
                  setCurrentPage((page) => Math.max(1, page - 1))
                }
              >
                <ChevronLeft size={13} />
                Previous
              </button>

              {Array.from(
                { length: totalPages },
                (_, index) => index + 1
              ).map((page) => (
                <button
                  type="button"
                  key={page}
                  className={`referral-page-button ${
                    currentPage === page ? "active" : ""
                  }`}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                className="referral-page-button"
                disabled={currentPage === totalPages}
                onClick={() =>
                  setCurrentPage((page) =>
                    Math.min(totalPages, page + 1)
                  )
                }
              >
                Next
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: TOP REFERRERS */}
        <aside className="referral-leaderboard-panel">
          <p className="referral-leaderboard-eyebrow">
            <Trophy size={12} fill="#e6ad27" />
            TOP REFERRERS
          </p>

          <div className="referral-leaderboard-title-row">
            <h2 className="referral-leaderboard-title">
              October 2024 Stars
            </h2>

            <span className="referral-pan-india">
              Pan-India
            </span>
          </div>

          <div className="referral-leader-list">
            {topReferrers.map((person) => (
              <div
                className="referral-leader-card"
                key={person.rank}
              >
                <div className="referral-leader-rank">
                  {person.rank}
                </div>

                <div className="referral-leader-details">
                  <p className="referral-leader-name">
                    {person.name}
                  </p>

                  <p className="referral-leader-city">
                    {person.city}
                  </p>
                </div>

                <div className="referral-leader-stats">
                  <p className="referral-leader-count">
                    {person.referrals} Referrals
                  </p>

                  <p className="referral-leader-earned">
                    {person.earned} Earned
                  </p>
                </div>
              </div>
            ))}

            {/* CURRENT USER */}
            <div className="referral-leader-card current-user">
              <div className="referral-leader-rank">
                #14
              </div>

              <div className="referral-leader-details">
                <p className="referral-leader-name">
                  Rajesh Sharma{" "}
                  <span className="referral-you-badge">
                    YOU
                  </span>
                </p>

                <p className="referral-leader-city">
                  New Delhi (Rank #14)
                </p>
              </div>

              <div className="referral-leader-stats">
                <p className="referral-leader-count">
                  18 Referrals
                </p>

                <p className="referral-leader-earned">
                  ₹4,500 Earned
                </p>
              </div>
            </div>
          </div>

          {/* VOUCHER FOOTER - MATCH REFERENCE */}
          <div className="referral-leaderboard-footer">
            <span className="footer-first-line">
              Top 3 referrers at month-end win an additional{" "}
              <strong className="footer-amount">₹5,000</strong>
            </span>

            <strong className="footer-voucher">
              Bharat Shopping Voucher!
            </strong>
          </div>
        </aside>
      </section>
    </>
  );
}

export default ReferralActivity;
