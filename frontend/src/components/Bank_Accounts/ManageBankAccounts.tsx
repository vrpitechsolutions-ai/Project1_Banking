import { useRef, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Eye, EyeOff, LockKeyhole, Plus } from "lucide-react";

import Header from "./Header";
import Breadcrumb from "./Breadcrumb";
import AccountSidebar, { type AccountSidebarItem } from "./AccountSidebar";
import BankAccountCard, { type BankAccount } from "./BankAccountCard";
import DeleteConfirmationPreview from "./DeleteConfirmationPreview";
import TrustStrip from "./TrustStrip";
import Footer from "./Footer";

const initialAccounts: BankAccount[] = [
  { id: 1, bankName: "HDFC Bank", accountHolder: "Rajesh Sharma", accountNumber: "50100000004092", accountType: "Savings Account", isPrimary: true, ifsc: "HDFC0000128", branch: "Connaught Place, New Delhi", verification: "Active Penny Drop Verified" },
  { id: 2, bankName: "State Bank of India", accountHolder: "Rajesh Sharma", accountNumber: "30000008291", accountType: "Current / Salary Account", isPrimary: false, ifsc: "SBIN0000691", branch: "Parliament Street, New Delhi", verification: "Verified & Ready" },
  { id: 3, bankName: "ICICI Bank", accountHolder: "Rajesh Sharma", accountNumber: "000401001530", accountType: "Savings Account", isPrimary: false, ifsc: "ICIC0000007", branch: "Cyber City, Gurugram", verification: "Verified via Penny Drop" },
];

const inputClass =
  "w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-[#173f8a] focus:ring-2 focus:ring-blue-100";

const emptyForm = { name: "", ifsc: "", number: "", confirm: "" };

const cleanName = (value: string) => value.replace(/[^A-Za-z .]/g, "").slice(0, 50);
const cleanNumber = (value: string) => value.replace(/\D/g, "").slice(0, 18);
const cleanIfsc = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 11);

const ManageBankAccounts = () => {
  const [activeNav, setActiveNav] = useState("Bank Accounts");
  const [sidebarItem, setSidebarItem] = useState<AccountSidebarItem>("Bank Accounts");
  const [accounts, setAccounts] = useState<BankAccount[]>(initialAccounts);
  const [deleteId, setDeleteId] = useState(2);
  const [form, setForm] = useState(emptyForm);
  const [showNumber, setShowNumber] = useState(false);
  const [primary, setPrimary] = useState(false);
  const [error, setError] = useState("");
  const formRef = useRef<HTMLElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const accountsMatch = form.number.length >= 9 && form.number === form.confirm;
  const isValidIfsc = /^[A-Z]{4}0[A-Z0-9]{6}$/.test(form.ifsc);
  const isHdfc = isValidIfsc && form.ifsc.startsWith("HDFC");
  const primaryAccount = accounts.find((a) => a.isPrimary);
  const deleteAccount =
    accounts.find((a) => a.id === deleteId && !a.isPrimary) ??
    accounts.find((a) => !a.isPrimary);

  const update = (key: keyof typeof emptyForm, value: string) => {
    setError("");
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const makePrimary = (id: number) =>
    setAccounts((list) => list.map((a) => ({ ...a, isPrimary: a.id === id })));

  const editNickname = (id: number) => {
    const nickname = window.prompt("Enter nickname");
    if (nickname === null) return;
    setAccounts((list) => list.map((a) => (a.id === id ? { ...a, nickname } : a)));
  };

  const askDelete = (id: number) => {
    setDeleteId(id);
    dialogRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const resetForm = () => {
    setForm(emptyForm);
    setShowNumber(false);
    setPrimary(false);
    setError("");
  };

  const getError = () => {
    if (!form.name.trim() || !form.ifsc || !form.number || !form.confirm) {
      return "Please fill all the fields.";
    }
    if (form.name.trim().length < 3) return "Name must have at least 3 characters.";
    if (!isValidIfsc) return "Enter a valid IFSC code (example: HDFC0001234).";
    if (form.number.length < 9) return "Account number must be 9 to 18 digits.";
    if (form.number !== form.confirm) return "Account numbers do not match.";
    return "";
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const message = getError();
    if (message) {
      setError(message);
      return;
    }

    const newAccount: BankAccount = {
      id: Date.now(),
      bankName: isHdfc ? "HDFC Bank" : "Other Bank",
      accountHolder: form.name.trim(),
      accountNumber: form.number,
      accountType: "Savings Account",
      isPrimary: primary,
      ifsc: form.ifsc,
      branch: isHdfc ? "Sector 18, Noida" : "",
      verification: "Verification Pending",
    };
    setAccounts((list) => [
      ...(primary ? list.map((a) => ({ ...a, isPrimary: false })) : list),
      newAccount,
    ]);
    resetForm();
  };

  return (
    <div className="min-h-screen bg-[#f6f8fb] text-slate-800">
      <Header activeNav={activeNav} onSelectNav={setActiveNav} />

      <div className="mx-auto max-w-[1200px] px-4">
        <Breadcrumb />

        <div className="mt-3 flex flex-col gap-6 lg:flex-row lg:items-start">
          <AccountSidebar activeItem={sidebarItem} onSelectItem={setSidebarItem} />

          <main className="min-w-0 flex-1 space-y-5">
            {activeNav === "Orders" ? (
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-bold text-slate-900">My Orders &amp; Refunds</h2>
                <p className="mt-1 text-sm text-slate-500">Track your orders and instant bank refund settlements.</p>
                <div className="mt-4 space-y-3">
                  {[
                    { item: "Boat Airdopes 141", orderId: "#BHT-99201", status: "Out for Delivery", amount: "₹1,299" },
                    { item: "Prestige Electric Kettle", orderId: "#BHT-98412", status: "Delivered", amount: "₹899" },
                  ].map((o) => (
                    <div key={o.orderId} className="flex items-center justify-between rounded-lg border border-slate-200 p-4">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{o.item}</p>
                        <p className="text-xs text-slate-500">Order {o.orderId}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-[#173f8a]">{o.amount}</p>
                        <span className="text-xs font-medium text-emerald-700">{o.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : activeNav === "Services" ? (
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-bold text-slate-900">Banking &amp; Financial Services</h2>
                <p className="mt-1 text-sm text-slate-500">Manage penny-drop verification, auto-refunds, and referral payouts.</p>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[
                    { title: "Instant Penny Drop Verification", desc: "Verify any Indian bank account in 5 seconds with ₹1.00." },
                    { title: "Auto-Refund Settlement", desc: "Receive e-commerce refunds directly to your primary bank account." },
                  ].map((s) => (
                    <div key={s.title} className="rounded-lg border border-slate-200 p-4">
                      <h3 className="text-sm font-bold text-slate-900">{s.title}</h3>
                      <p className="mt-1 text-xs text-slate-500">{s.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : activeNav === "UPI & Wallet" ? (
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-bold text-slate-900">UPI &amp; Bharat Wallet</h2>
                <p className="mt-1 text-sm text-slate-500">Linked UPI IDs and Bharat Stored Wallet balance.</p>
                <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50/50 p-4">
                  <p className="text-xs font-semibold text-slate-600">Primary UPI ID</p>
                  <p className="mt-1 font-mono text-base font-bold text-[#173f8a]">rajesh.sharma@bharatpay</p>
                  <p className="mt-2 text-xs text-emerald-700">✓ Linked to HDFC Bank (•••• 4092)</p>
                </div>
              </div>
            ) : activeNav === "Help" ? (
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-bold text-slate-900">Bank Accounts Help &amp; FAQs</h2>
                <div className="mt-4 space-y-3">
                  {[
                    { q: "How does Penny Drop verification work?", a: "We deposit ₹1.00 into your bank account to verify the account holder name and IFSC." },
                    { q: "Can I change my Primary account?", a: "Yes, click 'Make Primary' on any verified account to set it as your default refund destination." },
                  ].map((f) => (
                    <div key={f.q} className="rounded-lg border border-slate-200 p-4">
                      <h3 className="text-sm font-bold text-slate-900">{f.q}</h3>
                      <p className="mt-1 text-xs text-slate-600">{f.a}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Manage Bank Accounts</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Link and manage verified bank accounts for instant refund settlements,
                  e-commerce cashbacks, and referral payouts.
                </p>
              </div>
              <button
                type="button"
                onClick={() => formRef.current?.scrollIntoView({ behavior: "smooth" })}
                className="inline-flex items-center gap-2 rounded-lg bg-[#173f8a] px-4 py-2.5 text-sm font-semibold text-white"
              >
                <Plus size={16} /> Add New Account
              </button>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-green-300 bg-green-50 p-4">
              <CheckCircle2 size={20} className="shrink-0 text-green-700" />
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Bank Account Verified Successfully via Penny Drop (₹1.00)
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  State Bank of India (Ending in •••• 8291) was validated for account holder
                  Rajesh Sharma on 28 Oct 2024. Ready for instant UPI auto-refunds and
                  referral withdrawals.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-bold text-slate-900">
                Saved Accounts{" "}
                <span className="ml-1 rounded-full bg-blue-50 px-2 py-0.5 text-xs text-[#173f8a]">
                  {accounts.length} Active
                </span>
              </h3>
              {accounts.map((account) => (
                <BankAccountCard
                  key={account.id}
                  account={account}
                  onMakePrimary={makePrimary}
                  onDelete={askDelete}
                  onEdit={editNickname}
                />
              ))}
            </div>

            <section ref={formRef} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900">Add New Bank Account</h3>
              <p className="mt-1 text-sm text-slate-500">
                Enter your bank credentials. We verify your account instantly by depositing
                ₹1.00 (penny drop) directly into your account.
              </p>

              <form onSubmit={handleSubmit} autoComplete="off" className="mt-5">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Account Holder&apos;s Name
                    <input
                      className={inputClass + " mt-2 font-normal"}
                      placeholder="Enter account holder's name"
                      maxLength={50}
                      value={form.name}
                      onChange={(e) => update("name", cleanName(e.target.value))}
                    />
                  </label>

                  <label className="text-sm font-semibold text-slate-700">
                    IFSC Code
                    <input
                      className={inputClass + " mt-2 font-normal uppercase"}
                      placeholder="Enter IFSC code"
                      maxLength={11}
                      value={form.ifsc}
                      onChange={(e) => update("ifsc", cleanIfsc(e.target.value))}
                    />
                  </label>

                  <label className="text-sm font-semibold text-slate-700">
                    Bank Account Number
                    <div className="relative mt-2">
                      <input
                        type={showNumber ? "text" : "password"}
                        inputMode="numeric"
                        autoComplete="new-password"
                        className={inputClass + " pr-12 font-normal"}
                        placeholder="Enter account number"
                        maxLength={18}
                        value={form.number}
                        onChange={(e) => update("number", cleanNumber(e.target.value))}
                      />
                      <button
                        type="button"
                        onClick={() => setShowNumber((v) => !v)}
                        aria-label={showNumber ? "Hide account number" : "Show account number"}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                      >
                        {showNumber ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </label>

                  <label className="text-sm font-semibold text-slate-700">
                    Re-enter Account Number
                    <input
                      className={inputClass + " mt-2 font-normal"}
                      inputMode="numeric"
                      placeholder="Re-enter account number"
                      maxLength={18}
                      value={form.confirm}
                      onPaste={(e) => e.preventDefault()}
                      onChange={(e) => update("confirm", cleanNumber(e.target.value))}
                    />
                    {accountsMatch && (
                      <span className="mt-1 block text-xs text-green-600">
                        ✓ Account numbers match
                      </span>
                    )}
                  </label>
                </div>

                {isHdfc && (
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-green-200 bg-blue-50 p-4">
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        <span className="mr-2 text-[10px] uppercase text-blue-600">
                          Bank Auto-Detected:
                        </span>
                        HDFC Bank Ltd.
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Branch: Sector 18, Noida | City/State: Gautam Buddha Nagar, Uttar Pradesh
                      </p>
                    </div>
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-green-700">
                      <CheckCircle2 size={16} /> Instant Payouts Supported
                    </span>
                  </div>
                )}

                <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                  <input
                    type="checkbox"
                    checked={primary}
                    onChange={(e) => setPrimary(e.target.checked)}
                    className="h-4 w-4"
                  />
                  Set this account as primary for e-commerce refunds &amp; referral earnings
                </label>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#173f8a] px-5 py-3 text-sm font-semibold text-white"
                  >
                    <LockKeyhole size={16} /> Verify via Penny Drop &amp; Save Account
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold"
                  >
                    Cancel
                  </button>
                </div>

                {error && (
                  <p role="alert" className="mt-3 flex items-center gap-1.5 text-sm font-medium text-red-600">
                    <AlertCircle size={16} /> {error}
                  </p>
                )}
              </form>
            </section>

            <div ref={dialogRef}>
              {deleteAccount && (
                <DeleteConfirmationPreview
                  bankName={deleteAccount.bankName}
                  last4={deleteAccount.accountNumber.slice(-4)}
                  primaryBankName={primaryAccount?.bankName}
                  primaryLast4={primaryAccount?.accountNumber.slice(-4)}
                  onCancel={() => formRef.current?.scrollIntoView({ behavior: "smooth" })}
                  onConfirmDelete={() =>
                    setAccounts((list) => list.filter((a) => a.id !== deleteAccount.id))
                  }
                />
              )}
            </div>

            <TrustStrip />
              </>
            )}
          </main>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default ManageBankAccounts;