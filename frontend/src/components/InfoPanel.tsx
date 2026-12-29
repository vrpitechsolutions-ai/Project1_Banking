import {
  Shield,
  Zap,
  Gift,
  CreditCard,
  CheckCircle2,
  QrCode,
} from "lucide-react";

function InfoPanel() {
  return (
    <section
      className="
        w-full
        lg:w-[355px]
        min-h-[535px]
        bg-gradient-to-br
        from-[#294C99]
        via-[#1B3677]
        to-[#17254B]
        text-white
        px-8
        py-8
        flex
        flex-col
        rounded-t-xl
        lg:rounded-t-none
        lg:rounded-l-xl
      "
    >
      {/* Top badges */}
      <div className="flex items-center justify-between mb-5">
        <span
          className="
            text-[9px]
            font-semibold
            tracking-wide
            bg-white/10
            border
            border-white/20
            rounded-full
            px-3
            py-1
            flex
            items-center
            gap-1
          "
        >
          <Shield size={11} className="text-green-400" />
          RBI & NPCI VERIFIED
        </span>

        <span className="text-[9px] tracking-widest text-blue-100">
          v2.4.1
        </span>
      </div>

      {/* Main heading */}
      <h2 className="text-[23px] leading-[30px] font-bold mb-2">
        One app for shopping,
        <br />
        payments and rewards.
      </h2>

      {/* Description */}
      <p className="text-[11px] leading-[17px] text-blue-100 mb-8">
        Institutional reliability meets effortless everyday transactions
        across 19,000+ Indian pincodes.
      </p>

      {/* Features */}
      <div className="space-y-5">

        {/* Secure payments */}
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 shrink-0 rounded-md bg-white/10 border border-white/10 flex items-center justify-center">
            <Shield size={17} className="text-green-400" />
          </div>

          <div>
            <h3 className="text-[12px] font-medium">
              Secure payments
            </h3>
            <p className="text-[10px] leading-[15px] text-blue-100">
              256-bit AES encryption, RuPay & certified NPCI rails
            </p>
          </div>
        </div>

        {/* Instant recharges */}
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 shrink-0 rounded-md bg-white/10 border border-white/10 flex items-center justify-center">
            <Zap size={17} className="text-yellow-400" />
          </div>

          <div>
            <h3 className="text-[12px] font-medium">
              Instant recharges
            </h3>
            <p className="text-[10px] leading-[15px] text-blue-100">
              Utility bills, DTH & Fastag with zero surcharges
            </p>
          </div>
        </div>

        {/* Cashback */}
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 shrink-0 rounded-md bg-white/10 border border-white/10 flex items-center justify-center">
            <Gift size={17} className="text-orange-400" />
          </div>

          <div>
            <h3 className="text-[12px] font-medium">
              Cashback and referral rewards
            </h3>
            <p className="text-[10px] leading-[15px] text-blue-100">
              Earn up to ₹500 per friend & instant merchant scratch cards
            </p>
          </div>
        </div>

      </div>

      {/* Bottom section */}
      <div className="mt-auto pt-8">

        <div className="border-t border-white/10 pt-6">

          {/* Certification badges */}
          <div className="flex items-center justify-between rounded-md bg-white/10 border border-white/10 px-3 py-2">

            <div className="flex items-center gap-2">
              <QrCode size={13} className="text-yellow-400" />
              <span className="text-[10px]">
                Bharat QR Certified
              </span>
            </div>

            <div className="h-3 border-l border-white/20" />

            <div className="flex items-center gap-1">
              <CreditCard size={13} />
              <span className="text-[10px]">
                RuPay Direct
              </span>
            </div>

          </div>

          {/* Operational status */}
          <div className="flex items-center gap-2 mt-3">
            <CheckCircle2 size={10} className="text-green-400" />

            <p className="text-[9px] text-green-400">
              NPCI 2.0 Auth Rails Operational | 99.85% SLA
            </p>
          </div>

        </div>
      </div>
    </section>
  );
}

export default InfoPanel;