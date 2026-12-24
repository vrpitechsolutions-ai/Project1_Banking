import { AlertTriangle, Info, Trash2 } from "lucide-react";

interface DeleteConfirmationPreviewProps {
  bankName?: string;
  last4?: string;
  primaryBankName?: string;
  primaryLast4?: string;
  onCancel?: () => void;
  onConfirmDelete?: () => void;
}

export default function DeleteConfirmationPreview({
  bankName = "State Bank of India",
  last4 = "8291",
  primaryBankName = "HDFC Bank",
  primaryLast4 = "4092",
  onCancel,
  onConfirmDelete,
}: DeleteConfirmationPreviewProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Interactive Component Preview: Confirmation Dialog
        </p>
        <span className="rounded bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-600">
          Destructive Action State
        </span>
      </div>

      <div className="mx-auto max-w-[520px] rounded-xl border border-slate-200 bg-white p-6 shadow-md">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-slate-900">
              Delete Bank Account?
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Are you sure you want to remove your{" "}
              <span className="font-semibold text-slate-900">
                {bankName} (•••• {last4})
              </span>
              ? Pending e-commerce refunds and referral payouts will default to
              your primary account ({primaryBankName} •••• {primaryLast4}).
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-2.5 rounded-lg border-l-4 border-red-600 bg-[#E4E8FA] px-3.5 py-3 text-xs text-slate-700">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <p>
            You will need to complete penny-drop re-verification if you add this
            account back in the future.
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel / Keep Account
          </button>
          <button
            type="button"
            onClick={onConfirmDelete}
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            <Trash2 className="h-4 w-4" />
            Yes, Delete Account
          </button>
        </div>
      </div>
    </section>
  );
}