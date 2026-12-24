import { useRef } from "react";
import {
  BadgeCheck,
  CalendarDays,
  Check,
  ChevronDown,
  Mail,
  Pencil,
  UserRound,
  UserRoundCog,
  X,
} from "lucide-react";
import type { ProfileDetails } from "../../data/profileSupport";

type EditableProfileField =
  | "fullName"
  | "email"
  | "phone"
  | "gender"
  | "dateOfBirth";

type PersonalInformationProps = {
  profile: ProfileDetails;
  draft: ProfileDetails;
  editing: boolean;
  errors: Partial<Record<EditableProfileField, string>>;
  notice: { type: "success" | "error"; message: string } | null;
  onEdit: () => void;
  onCancel: () => void;
  onChange: (field: EditableProfileField, value: string) => void;
  onSave: () => void;
};

const fieldClass = (editing: boolean, hasError: boolean) =>
  `mt-1 min-h-[45px] w-full rounded-lg border px-3.5 py-2 text-base text-slate-800 outline-none disabled:opacity-100 ${
    hasError
      ? "border-red-400 bg-red-50/40"
      : "border-[#c9cad8] bg-white"
  } ${
    editing
      ? "transition focus:border-[#153579] focus:ring-2 focus:ring-blue-100"
      : "pointer-events-none cursor-default select-none"
  }`;

const formatDateOfBirth = (value: string) => {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(date);
};

const formatPhoneDisplay = (value: string) =>
  value.length === 10 ? `${value.slice(0, 5)} ${value.slice(5)}` : value;

function PersonalInformation({
  profile,
  draft,
  editing,
  errors,
  notice,
  onEdit,
  onCancel,
  onChange,
  onSave,
}: PersonalInformationProps) {
  const dateInputRef = useRef<HTMLInputElement>(null);
  const fieldLabel = `block min-w-0 text-[13px] font-medium text-slate-600 ${
    editing ? "" : "cursor-default select-none"
  }`;
  const emailStatus = profile.emailVerified ? "Verified" : "Verification pending";
  const phoneStatus = profile.phoneVerified
    ? "OTP Verified"
    : "Verification pending";
  const openDatePicker = () => {
    const input = dateInputRef.current;
    if (!editing || !input || input.disabled) return;
    if (typeof input.showPicker === "function") {
      input.showPicker();
    } else {
      input.focus();
      input.click();
    }
  };

  return (
    <div
      id="personal-information"
      className="scroll-mt-40"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#d6d7e2] pb-5">
        <div>
          <div className="flex items-center gap-2">
            <UserRoundCog className="h-[18px] w-[18px] shrink-0 text-[#153579]" />
            <h1 className="text-base font-bold text-slate-900">
              Personal &amp; Contact Information
            </h1>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Manage your official credentials, delivery notifications, and primary contact points.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {!editing ? (
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#c9cad8] bg-white px-3.5 text-[13px] font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Profile
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onCancel}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 text-[13px] font-semibold text-slate-700 hover:bg-slate-50"
              >
                <X className="h-3.5 w-3.5" />
                Cancel
              </button>
              <button
                type="button"
                onClick={onSave}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#082f83] px-3.5 text-[13px] font-semibold text-white hover:bg-[#173d91]"
              >
                <Check className="h-3.5 w-3.5" />
                Save Changes
              </button>
            </>
          )}
        </div>
      </div>

      {notice && (
        <p
          role={notice.type === "error" ? "alert" : "status"}
          className={`mt-3 rounded-md px-3 py-2 text-xs ${
            notice.type === "error"
              ? "bg-red-50 text-red-800"
              : "bg-emerald-50 text-emerald-800"
          }`}
        >
          {notice.message}
        </p>
      )}

      <div className="grid gap-x-5 gap-y-7 border-b border-[#d6d7e2] py-6 sm:grid-cols-2 lg:grid-cols-4">
        <label className={`${fieldLabel} lg:col-span-2`}>
          Full Name
          <span className="relative block">
            <input
              value={draft.fullName}
              onChange={(event) => onChange("fullName", event.target.value)}
              disabled={!editing}
              placeholder="Enter your full name"
              autoComplete="name"
              className={fieldClass(editing, Boolean(errors.fullName))}
            />
            <UserRound className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          </span>
          {errors.fullName && (
            <span className="mt-1 block text-[10px] text-red-700">
              {errors.fullName}
            </span>
          )}
        </label>

        <label className={`${fieldLabel} lg:col-span-2`}>
          <span className="flex min-h-4 items-center justify-between gap-2">
            Email Address
            <span
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold ${
                profile.emailVerified
                  ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                  : "bg-amber-50 text-amber-800"
              }`}
            >
              <BadgeCheck className="h-3 w-3" />
              {emailStatus}
            </span>
          </span>
          <span className="relative block">
            <input
              type="email"
              value={draft.email}
              onChange={(event) => onChange("email", event.target.value)}
              disabled={!editing}
              placeholder="name@example.com"
              autoComplete="email"
              className={fieldClass(editing, Boolean(errors.email))}
            />
            <Mail className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          </span>
          {errors.email && (
            <span className="mt-1 block text-[10px] text-red-700">
              {errors.email}
            </span>
          )}
        </label>

        <label className={`${fieldLabel} lg:col-span-2`}>
          <span className="flex min-h-4 items-center justify-between gap-2">
            Phone Number (Indian Mobile)
            <span
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold ${
                profile.phoneVerified
                  ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                  : "bg-amber-50 text-amber-800"
              }`}
            >
              <BadgeCheck className="h-3 w-3" />
              {phoneStatus}
            </span>
          </span>
          <span
            className={`mt-1 flex min-h-[45px] overflow-hidden rounded-lg border border-[#c9cad8] ${
              editing ? "transition focus-within:ring-2 focus-within:ring-blue-100" : ""
            }`}
          >
            <span className="flex min-w-[64px] flex-col items-center justify-center gap-0.5 border-r border-[#c9cad8] bg-[#f1f3fb] px-2 text-[10px] font-semibold leading-tight text-slate-700">
              <span aria-hidden="true">🇮🇳</span>
              +91
            </span>
            <input
              type="tel"
              inputMode="numeric"
              value={editing ? draft.phone : formatPhoneDisplay(draft.phone)}
              onChange={(event) =>
                onChange("phone", event.target.value.replace(/\D/g, "").slice(0, 10))
              }
              disabled={!editing}
              placeholder="10-digit mobile number"
              autoComplete="tel-national"
              className={`min-w-0 flex-1 bg-transparent px-3.5 text-base text-slate-800 outline-none disabled:opacity-100 ${
                errors.phone ? "bg-red-50/50" : "bg-white"
              } ${editing ? "" : "pointer-events-none cursor-default select-none"}`}
            />
          </span>
          {errors.phone && (
            <span className="mt-1 block text-[10px] text-red-700">
              {errors.phone}
            </span>
          )}
        </label>

        <label className={fieldLabel}>
          Gender
          <span className="relative block">
            <select
              value={draft.gender}
              onChange={(event) => onChange("gender", event.target.value)}
              disabled={!editing}
              className={`${fieldClass(editing, false)} appearance-none pr-9 disabled:cursor-default disabled:opacity-100`}
            >
              <option value="">Select</option>
              <option>Female</option>
              <option>Male</option>
              <option>Non-binary</option>
              <option>Prefer not to say</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          </span>
        </label>

        <label className={fieldLabel}>
          Date of Birth
          <span className="relative block">
            <input
              ref={dateInputRef}
              type={editing ? "date" : "text"}
              value={
                editing
                  ? draft.dateOfBirth
                  : formatDateOfBirth(draft.dateOfBirth)
              }
              onChange={(event) =>
                onChange("dateOfBirth", event.target.value)
              }
              disabled={!editing}
              placeholder="Select date"
              className={`${fieldClass(editing, false)} profile-date-input pr-9`}
            />
            <button
              type="button"
              onClick={(event) => {
                event.preventDefault();
                openDatePicker();
              }}
              disabled={!editing}
              aria-label="Choose date of birth"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-slate-500 disabled:cursor-default disabled:opacity-100 enabled:hover:bg-slate-50"
            >
              <CalendarDays className="h-4 w-4" />
            </button>
          </span>
        </label>
      </div>
    </div>
  );
}

export default PersonalInformation;
