
import { useEffect, useRef, useState } from "react";
import {
  Gift,
  User,
  Mail,
  Phone,
  CalendarDays,
  CheckCircle2,
  Clock,
  Send,
  AlertCircle,
} from "lucide-react";

type Occasion = "Birthday" | "Anniversary" | "Diwali / Eid" | "";
type DeliveryType = "instant" | "later" | "";

type GiftForm = {
  name: string;
  email: string;
  mobile: string;
  occasion: Occasion;
  message: string;
  delivery: DeliveryType;
  deliveryDate: string;
  deliveryTime: string;
};

type GiftField = keyof GiftForm;

type PersonalizedGiftingProps = {
  onValidationChange?: (isValid: boolean) => void;
};

const getTodayDate = (): string => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const occasionOptions: {
  id: Exclude<Occasion, "">;
  label: string;
  icon: string;
  message: string;
}[] = [
  {
    id: "Birthday",
    label: "Birthday",
    icon: "🎂",
    message:
      "Happy Birthday! Wishing you a wonderful day filled with happiness, love and special surprises. Enjoy your gift!",
  },
  {
    id: "Anniversary",
    label: "Anniversary",
    icon: "💍",
    message:
      "Happy Anniversary! Wishing you both a lifetime of love, happiness and beautiful memories. Enjoy this special gift!",
  },
  {
    id: "Diwali / Eid",
    label: "Diwali / Eid",
    icon: "🪔",
    message:
      "Wishing you and your family a joyful celebration filled with happiness, prosperity and wonderful moments. Happy Diwali / Eid!",
  },
];

const validateField = (field: GiftField, value: string): string => {
  switch (field) {
    case "name": {
      const name = value.trim();

      if (!name) return "Recipient name is required.";
      if (name.length < 2) return "Name must contain at least 2 characters.";
      if (name.length > 60) return "Name cannot exceed 60 characters.";

      if (!/^[A-Za-z][A-Za-z\s.'-]*$/.test(name)) {
        return "Enter a valid name using letters only.";
      }

      return "";
    }

    case "email": {
      const email = value.trim();

      if (!email) return "Email address is required.";
      if (email.length > 254) return "Email address is too long.";

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        return "Enter a valid email address.";
      }

      return "";
    }

    case "mobile":
      if (!value) return "Mobile number is required.";

      if (!/^[6-9]\d{9}$/.test(value)) {
        return "Enter a valid 10-digit Indian mobile number.";
      }

      return "";

    case "occasion":
      if (!value) return "Please select a greeting occasion.";
      return "";

    case "message":
      if (!value.trim()) return "Greeting message is required.";

      if (value.trim().length < 5) {
        return "Message must contain at least 5 characters.";
      }

      if (value.length > 250) {
        return "Message cannot exceed 250 characters.";
      }

      return "";

    default:
      return "";
  }
};

export default function PersonalizedGifting({
  onValidationChange,
}: PersonalizedGiftingProps) {
  const [enabled, setEnabled] = useState<boolean>(true);

  const [form, setForm] = useState<GiftForm>({
    name: "",
    email: "",
    mobile: "",
    occasion: "",
    message: "",
    delivery: "",
    deliveryDate: getTodayDate(),
    deliveryTime: "",
  });

  const [touched, setTouched] = useState<
    Partial<Record<GiftField, boolean>>
  >({});

  const [submitted] = useState<boolean>(false);
  const [minimumDate, setMinimumDate] = useState<string>(getTodayDate());

  const timeInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setMinimumDate(getTodayDate());
    }, 60000);

    return () => window.clearInterval(intervalId);
  }, []);

  const updateField = (field: GiftField, value: string) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const markTouched = (field: GiftField) => {
    setTouched((previous) => ({
      ...previous,
      [field]: true,
    }));
  };

  const scheduledDateTime =
    form.deliveryDate && form.deliveryTime
      ? new Date(`${form.deliveryDate}T${form.deliveryTime}`).getTime()
      : 0;

  const isScheduledDateTimeValid =
    Boolean(form.deliveryDate) &&
    Boolean(form.deliveryTime) &&
    scheduledDateTime > Date.now();

  const recipientDetailsValid =
    !validateField("name", form.name) &&
    !validateField("email", form.email) &&
    !validateField("mobile", form.mobile) &&
    !validateField("occasion", form.occasion) &&
    !validateField("message", form.message);

  const formValid =
    !enabled ||
    (
      recipientDetailsValid &&
      form.delivery !== "" &&
      (
        form.delivery === "instant" ||
        (
          form.delivery === "later" &&
          isScheduledDateTimeValid
        )
      )
    );

  useEffect(() => {
    onValidationChange?.(formValid);
  }, [formValid, onValidationChange]);

  const getError = (field: GiftField): string => {
    if (!touched[field] && !submitted) return "";

    if (field === "name" || field === "email" ||
        field === "mobile" || field === "occasion" ||
        field === "message") {
      return validateField(field, form[field]);
    }

    if (field === "deliveryDate" && form.delivery === "later") {
      if (!form.deliveryDate) return "Please select a delivery date.";
    }

    if (field === "deliveryTime" && form.delivery === "later") {
      if (!form.deliveryTime) return "Please select a delivery time.";

      if (scheduledDateTime <= Date.now()) {
        return "Please select a future date and time.";
      }
    }

    return "";
  };

  const handleOccasionChange = (
    selectedOccasion: Exclude<Occasion, "">
  ) => {
    const selected = occasionOptions.find(
      (item) => item.id === selectedOccasion
    );

    setForm((previous) => ({
      ...previous,
      occasion: selectedOccasion,
      message: selected?.message ?? "",
    }));

    setTouched((previous) => ({
      ...previous,
      occasion: true,
      message: false,
    }));
  };

  const inputClass =
    "h-[39px] w-full rounded-lg border border-[#D6D7DC] bg-white px-3 pl-9 text-[12px] text-[#252932] outline-none transition-colors placeholder:text-[#A0A3AA] focus:border-[#173B82] focus:ring-1 focus:ring-[#173B82]/10";

  const labelClass =
    "mb-1.5 block text-[11px] font-semibold text-[#252932]";

  const errorClass =
    "mt-1 flex items-center gap-1 text-[10px] font-medium text-red-600";

  return (
    <section className="w-full rounded-[11px] border border-[#D5D5DA] bg-white px-[17px] py-[17px]">
      {/* HEADER */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2.5 text-[16px] font-bold text-[#252B38]">
          <span className="flex h-[27px] w-[27px] items-center justify-center rounded-md bg-[#FFF5DF]">
            <Gift size={17} className="text-[#B68A35]" />
          </span>
          Personalized Gifting
        </h2>

        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-label="Enable personalized gifting"
          onClick={() => setEnabled((previous) => !previous)}
          className={`relative h-[22px] w-[42px] shrink-0 rounded-full transition-colors ${
            enabled ? "bg-[#173B82]" : "bg-[#B9BDC6]"
          }`}
        >
          <span
            className={`absolute top-[3px] h-4 w-4 rounded-full bg-white shadow-sm transition-all ${
              enabled ? "left-[23px]" : "left-[3px]"
            }`}
          />
        </button>
      </div>

      <div className="mb-3 mt-3 border-t border-[#E5E5E8]" />

      {enabled ? (
        <>
          <p className="mb-3 text-[11px] leading-[16px] text-[#666A73]">
            Send this voucher directly to the recipient with a custom
            greeting card & instant SMS using PIN.
          </p>

          <div className="space-y-[13px]">
            {/* NAME */}
            <div>
              <label htmlFor="gift-name" className={labelClass}>
                Recipient Full Name *
              </label>

              <div className="relative">
                <User size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#777D87]" />

                <input
                  id="gift-name"
                  type="text"
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  onBlur={() => markTouched("name")}
                  maxLength={60}
                  autoComplete="name"
                  className={inputClass}
                  placeholder="Enter recipient full name"
                  aria-invalid={Boolean(getError("name"))}
                />
              </div>

              {getError("name") && (
                <p className={errorClass}>
                  <AlertCircle size={11} />
                  {getError("name")}
                </p>
              )}
            </div>

            {/* EMAIL */}
            <div>
              <label htmlFor="gift-email" className={labelClass}>
                Recipient Email (For E-Card) *
              </label>

              <div className="relative">
                <Mail size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#777D87]" />

                <input
                  id="gift-email"
                  type="email"
                  value={form.email}
                  onChange={(event) => updateField("email", event.target.value)}
                  onBlur={() => markTouched("email")}
                  maxLength={254}
                  autoComplete="email"
                  className={inputClass}
                  placeholder="Enter recipient email"
                  aria-invalid={Boolean(getError("email"))}
                />
              </div>

              {getError("email") && (
                <p className={errorClass}>
                  <AlertCircle size={11} />
                  {getError("email")}
                </p>
              )}
            </div>

            {/* MOBILE */}
            <div>
              <label htmlFor="gift-mobile" className={labelClass}>
                Recipient Mobile (Instant SMS PIN) *
              </label>

              <div className="flex h-[40px] overflow-hidden rounded-lg border border-[#D6D7DC] focus-within:border-[#173B82]">
                <div className="flex w-[55px] shrink-0 items-center justify-center gap-1 border-r border-[#D6D7DC] bg-[#F7F7F9] text-[11px] font-semibold text-[#303744]">
                  <Phone size={13} />
                  +91
                </div>

                <input
                  id="gift-mobile"
                  type="tel"
                  inputMode="numeric"
                  value={form.mobile}
                  onChange={(event) =>
                    updateField(
                      "mobile",
                      event.target.value.replace(/\D/g, "").slice(0, 10)
                    )
                  }
                  onBlur={() => markTouched("mobile")}
                  maxLength={10}
                  autoComplete="tel-national"
                  className="min-w-0 flex-1 bg-white px-3 text-[12px] text-[#252932] outline-none"
                  placeholder="Enter 10-digit mobile number"
                  aria-invalid={Boolean(getError("mobile"))}
                />
              </div>

              {getError("mobile") && (
                <p className={errorClass}>
                  <AlertCircle size={11} />
                  {getError("mobile")}
                </p>
              )}
            </div>

            {/* OCCASION */}
            <div>
              <label className={labelClass}>
                Select Greeting Occasion *
              </label>

              <div className="grid grid-cols-3 gap-1.5">
                {occasionOptions.map((item) => {
                  const selected = form.occasion === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleOccasionChange(item.id)}
                      className={`flex h-[34px] items-center justify-center gap-1 rounded-lg border px-1 text-[10px] font-semibold transition-colors ${
                        selected
                          ? "border-2 border-[#173B82] bg-[#EEF2FB] text-[#173B82]"
                          : "border-[#D6D8E0] bg-[#F5F6FA] text-[#505563] hover:border-[#173B82]"
                      }`}
                      aria-pressed={selected}
                    >
                      <span>{item.icon}</span>
                      <span className="whitespace-nowrap">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {getError("occasion") && (
                <p className={errorClass}>
                  <AlertCircle size={11} />
                  {getError("occasion")}
                </p>
              )}
            </div>

            {/* MESSAGE */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="gift-message" className={labelClass + " mb-0"}>
                  Custom Message *
                </label>

                <span className="text-[10px] text-[#92949B]">
                  {form.message.length}/250 chars
                </span>
              </div>

              <textarea
                id="gift-message"
                value={form.message}
                onChange={(event) =>
                  updateField("message", event.target.value.slice(0, 250))
                }
                onBlur={() => markTouched("message")}
                maxLength={250}
                rows={3}
                placeholder="Select an occasion or type your own message."
                className="w-full resize-none rounded-lg border border-[#D6D7DC] bg-white px-2.5 py-2 text-[11px] leading-[16px] text-[#343840] outline-none placeholder:text-[#A0A3AA] focus:border-[#173B82]"
                aria-invalid={Boolean(getError("message"))}
              />

              {getError("message") && (
                <p className={errorClass}>
                  <AlertCircle size={11} />
                  {getError("message")}
                </p>
              )}
            </div>

            {/* DELIVERY SCHEDULING */}
            <div className="border-t border-[#DEDEE2] pt-2.5">
              <h3 className="mb-2 text-[11px] font-bold text-[#292D36]">
                Delivery Scheduling
              </h3>

              {/* SEND INSTANTLY */}
              <button
                type="button"
                onClick={() =>
                  setForm((previous) => ({
                    ...previous,
                    delivery: "instant",
                  }))
                }
                className={`mb-2 flex min-h-[49px] w-full items-start gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                  form.delivery === "instant"
                    ? "border-[#173B82] bg-[#F0F3FC]"
                    : "border-[#D6D7DC] bg-white hover:border-[#173B82]"
                }`}
                aria-pressed={form.delivery === "instant"}
              >
                <span
                  className={`mt-1 h-[14px] w-[14px] shrink-0 rounded-full border ${
                    form.delivery === "instant"
                      ? "border-[4px] border-[#173B82] bg-white"
                      : "border border-[#A9ADB6] bg-white"
                  }`}
                />

                <span>
                  <span className="flex items-center gap-1 text-[11px] font-semibold text-[#30343D]">
                    <Send size={11} />
                    Send Instantly
                  </span>

                  <span className="block text-[10px] text-[#92949B]">
                    Dispatched within 60 seconds of successful payment
                  </span>
                </span>
              </button>

              {/* INSTANT CONFIRMATION - ONLY WHEN DETAILS ARE VALID */}
              {form.delivery === "instant" && recipientDetailsValid && (
                <div className="mb-2 flex gap-2 rounded-lg border border-[#B9DCC7] bg-[#EFFAF3] p-2.5">
                  <CheckCircle2
                    size={15}
                    className="mt-0.5 shrink-0 text-[#25834D]"
                  />

                  <div>
                    <p className="text-[10px] font-bold text-[#206C42]">
                      Instant delivery selected
                    </p>

                    <p className="mt-0.5 text-[10px] leading-4 text-[#52745F]">
                      Your gift voucher will be sent to the recipient's
                      email and mobile after successful payment.
                    </p>
                  </div>
                </div>
              )}

              {/* SCHEDULE FOR LATER */}
              <div
                className={`rounded-lg border px-2.5 py-2 transition-colors ${
                  form.delivery === "later"
                    ? "border-2 border-[#173B82] bg-[#F0F3FC]"
                    : "border-[#D6D7DC] bg-white"
                }`}
              >
                <button
                  type="button"
                  onClick={() =>
                    setForm((previous) => ({
                      ...previous,
                      delivery: "later",
                    }))
                  }
                  className="flex w-full items-center gap-2 text-left"
                  aria-pressed={form.delivery === "later"}
                >
                  <span
                    className={`h-[14px] w-[14px] shrink-0 rounded-full border ${
                      form.delivery === "later"
                        ? "border-[4px] border-[#173B82] bg-white"
                        : "border border-[#A9ADB6] bg-white"
                    }`}
                  />

                  <span className="text-[11px] font-semibold text-[#30343D]">
                    Schedule for Later Date
                  </span>

                  <span className="ml-auto rounded bg-[#FFF1D5] px-1.5 py-0.5 text-[9px] font-bold text-[#976C1C]">
                    Recommended
                  </span>
                </button>

                {form.delivery === "later" && (
                  <div className="mt-2 space-y-2 pl-5">
                    {/* DATE */}
                    <div className="relative">
                      <CalendarDays
                        size={13}
                        className="absolute left-2 top-1/2 -translate-y-1/2 text-[#64728A]"
                      />

                      <input
                        type="date"
                        value={form.deliveryDate}
                        min={minimumDate}
                        onChange={(event) => {
                          updateField("deliveryDate", event.target.value);
                          markTouched("deliveryDate");
                        }}
                        className="h-[34px] w-full rounded-md border border-[#D2D6DE] bg-white pl-8 pr-2 text-[11px] text-[#343840] outline-none focus:border-[#173B82]"
                        aria-label="Select delivery date"
                      />
                    </div>

                    {/* TIME */}
                    <div className="relative">
                      <Clock
                        size={13}
                        className="absolute left-2 top-1/2 -translate-y-1/2 text-[#64728A]"
                      />

                      <input
                        ref={timeInputRef}
                        type="time"
                        value={form.deliveryTime}
                        onChange={(event) => {
                          const selectedTime = event.currentTarget.value;

                          updateField("deliveryTime", selectedTime);
                          markTouched("deliveryTime");

                          window.setTimeout(() => {
                            timeInputRef.current?.blur();
                          }, 150);
                        }}
                        onBlur={() => markTouched("deliveryTime")}
                        className="h-[34px] w-full rounded-md border border-[#D2D6DE] bg-white pl-8 pr-2 text-[11px] text-[#343840] outline-none focus:border-[#173B82]"
                        aria-label="Select delivery time"
                      />
                    </div>

                    {getError("deliveryDate") && (
                      <p className={errorClass}>
                        <AlertCircle size={11} />
                        {getError("deliveryDate")}
                      </p>
                    )}

                    {getError("deliveryTime") && (
                      <p className={errorClass}>
                        <AlertCircle size={11} />
                        {getError("deliveryTime")}
                      </p>
                    )}

                    {isScheduledDateTimeValid && (
                      <p className="flex items-center gap-1 text-[10px] font-medium text-[#25834D]">
                        <CheckCircle2 size={11} />
                        Delivery date and time selected.
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* DELIVERY OPTION VALIDATION */}
              {!form.delivery && touched.delivery && (
                <p className={errorClass}>
                  <AlertCircle size={11} />
                  Please select a delivery option.
                </p>
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="flex items-start gap-2 py-2 text-[11px] leading-5 text-[#777D87]">
          <Clock size={15} className="mt-0.5 shrink-0" />
          Personalized gifting is disabled. Standard voucher delivery
          settings will apply.
        </div>
      )}

      {enabled && formValid && (
        <p className="mt-3 flex items-center gap-1 text-[10px] font-semibold text-[#25834D]">
          <CheckCircle2 size={12} />
          Gift details are valid.
        </p>
      )}
    </section>
  );
}
