import { useState } from "react";
import { Check, CircleCheck, Copy, Landmark, Star, Trash2, X } from "lucide-react";

export type BankAccount = {
  id: number;
  bankName: string;
  accountHolder: string;
  accountNumber: string;
  accountType: string;
  isPrimary: boolean;
  ifsc: string;
  branch: string;
  verification: string;
  nickname?: string;
};

type BankAccountCardProps = {
  account: BankAccount;
  onMakePrimary: (id: number) => void;
  onDelete: (id: number) => void;
  onEdit?: (id: number) => void;
};

const getBankLogo = (bankName: string) => {
  if (bankName.startsWith("HDFC")) return { code: "HDFC", color: "bg-[#183C86]" };
  if (bankName.startsWith("State Bank")) return { code: "SBI", color: "bg-[#0B2A5B]" };
  if (bankName.startsWith("ICICI")) return { code: "ICICI", color: "bg-[#C2410C]" };
  return { code: bankName.slice(0, 3).toUpperCase(), color: "bg-gray-600" };
};

const BankAccountCard = ({ account, onMakePrimary, onDelete }: BankAccountCardProps) => {
  const [copied, setCopied] = useState(false);
  const [nickname, setNickname] = useState(account.nickname ?? "");
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState(false);

  const logo = getBankLogo(account.bankName);
  const maskedNumber = "•••• •••• •••• " + account.accountNumber.slice(-4);

  const cardClass =
    "flex flex-col gap-4 rounded-xl border bg-white p-4 shadow-sm sm:flex-row sm:items-start " +
    (account.isPrimary ? "border-[#183C86]" : "border-gray-200");

  const logoClass =
    "flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg text-white " +
    logo.color;

  const startEdit = () => {
    setDraft(nickname);
    setEditing(true);
  };

  const saveNickname = () => {
    setNickname(draft.trim());
    setEditing(false);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(account.accountNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.alert("Unable to copy account number.");
    }
  };

  return (
    <div className={cardClass}>
      <div className={logoClass}>
        <span className="text-[9px] font-bold">{logo.code}</span>
        <Landmark size={18} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-bold text-gray-900">{account.bankName}</h3>

          {editing ? (
            <span className="flex items-center gap-1">
              <input
                autoFocus
                value={draft}
                maxLength={20}
                placeholder="Enter nickname"
                aria-label="Nickname"
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") saveNickname();
                  if (e.key === "Escape") setEditing(false);
                }}
                className="w-36 rounded-md border border-[#183C86] px-2 py-1 text-xs outline-none"
              />
              <button
                type="button"
                onClick={saveNickname}
                aria-label="Save nickname"
                className="rounded-md bg-[#183C86] p-1 text-white"
              >
                <Check size={14} />
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                aria-label="Cancel editing"
                className="rounded-md border border-gray-300 p-1 text-gray-600"
              >
                <X size={14} />
              </button>
            </span>
          ) : (
            nickname && <span className="text-xs text-gray-500">({nickname})</span>
          )}

          {account.isPrimary ? (
            <span className="flex items-center gap-1 rounded-full bg-[#183C86] px-2.5 py-0.5 text-[10px] font-bold text-white">
              <Star size={10} fill="currentColor" />
              PRIMARY FOR REFUNDS & PAYOUTS
            </span>
          ) : (
            <span className="rounded-full bg-[#EAF0FF] px-2.5 py-0.5 text-[10px] font-semibold text-[#4B5563]">
              Secondary Account
            </span>
          )}
        </div>

        <div className="mt-2 flex items-center gap-2">
          <p className="text-sm font-semibold tracking-wider text-gray-800">{maskedNumber}</p>
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy account number"
            className="text-gray-400 hover:text-[#183C86]"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
          </button>
        </div>

        <p className="mt-2 text-xs text-gray-500">
          Account Holder:{" "}
          <span className="font-semibold uppercase text-gray-800">{account.accountHolder}</span>
          {" · "}IFSC: {account.ifsc || "Not provided"}
          {" · "}
          {account.branch || "Not provided"}
        </p>

        <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
          Account Type: {account.accountType}
          <span className="flex items-center gap-1 font-medium text-green-700">
            <CircleCheck size={13} />
            {account.verification}
          </span>
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2 text-xs font-semibold">
        {account.isPrimary ? (
          <div className="text-right">
            <button
              type="button"
              onClick={startEdit}
              className="rounded-md border border-gray-300 px-3 py-2 text-gray-700 hover:border-[#183C86]"
            >
              Edit Nickname
            </button>
            <p className="mt-2 text-[10px] font-normal text-gray-400">Primary destination</p>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() => onMakePrimary(account.id)}
              className="rounded-md border border-gray-300 px-3 py-2 text-[#183C86] hover:border-[#183C86]"
            >
              Make Primary
            </button>
            <button
              type="button"
              onClick={() => onDelete(account.id)}
              className="flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-red-600 hover:bg-red-100"
            >
              <Trash2 size={13} />
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default BankAccountCard;