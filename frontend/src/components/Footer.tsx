<<<<<<< HEAD
function Footerpage() {
  return (
    <footer className="w-full bg-[#111827] px-6 py-10 text-white">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <h2 className="mb-3 text-xl font-bold">Bharat Commerce & Pay</h2>
          <p className="text-sm text-gray-300">
            Your trusted platform for shopping and digital payments.
          </p>
        </div>

        <div>
          <h3 className="mb-3 font-semibold">Quick Links</h3>
          <ul className="space-y-2 text-sm text-gray-300">
            <li>Home</li>
            <li>About Us</li>
            <li>Services</li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 font-semibold">Services</h3>
          <ul className="space-y-2 text-sm text-gray-300">
            <li>Mobile Recharge</li>
            <li>Bill Payments</li>
            <li>Online Shopping</li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 font-semibold">Contact</h3>
          <p className="text-sm text-gray-300">
            Email: support@example.com
          </p>
        </div>
      </div>

      <div className="mx-auto mt-8 max-w-7xl border-t border-gray-700 pt-5 text-center text-sm text-gray-400">
        © 2026 Bharat Commerce & Pay. All rights reserved.
=======
import { Headset } from "lucide-react";

function Footer() {
  return (
    <footer className="w-full border-t border-[#D6D9E8] bg-[#F0F2FF]">
      {/* Footer Container */}
      <div
        className="
          mx-auto
          w-full
          max-w-[1450px]
          px-4
          py-6
          sm:px-8
          lg:px-12
        "
      >
        {/* Main Footer Layout */}
        <div
          className="
            flex
            flex-col
            gap-6
            lg:flex-row
            lg:items-start
            lg:justify-between
            lg:gap-6
          "
        >
          {/* LEFT SECTION */}
          <div className="w-full lg:max-w-[440px] xl:max-w-[510px]">
            {/* Company Name and Badge */}
            <div className="flex flex-wrap items-center gap-2">
              <h2
                className="
                  text-[19px]
                  font-bold
                  tracking-tight
                  text-[#082B73]
                "
              >
                Bharat Commerce & Pay
              </h2>

              {/* PPI Badge */}
              <span
                className="
                  rounded-[3px]
                  bg-[#DFE5FA]
                  px-[7px]
                  py-[4px]
                  text-[10px]
                  font-bold
                  text-[#082B73]
                "
              >
                PPI COMPLIANT
              </span>
            </div>

            {/* Copyright */}
            <p
              className="
                mt-1.5
                max-w-[500px]
                text-[12px]
                font-medium
                leading-[16px]
                tracking-[0.1px]
                text-[#454857]
              "
            >
              © 2025 Bharat Commerce & Pay. All rights reserved.
              NPCI PPI Certified & RBI Compliant Grievance Redressal.
            </p>
          </div>

          {/* RIGHT SECTION */}
          <div
            className="
              flex
              w-full
              flex-col
              items-start
              gap-3
              lg:w-auto
              lg:items-center
            "
          >
            {/* Navigation Links */}
            <nav
              aria-label="Footer navigation"
              className="
                flex
                flex-wrap
                items-center
                gap-x-5
                gap-y-2.5
                lg:flex-nowrap
                xl:gap-x-7
              "
            >
              <a
                href="#privacy-policy"
                className="whitespace-nowrap text-[12px] font-medium tracking-wide text-[#454857] transition hover:text-[#082B73]"
              >
                Privacy Policy
              </a>

              <a
                href="#terms-of-service"
                className="whitespace-nowrap text-[12px] font-medium tracking-wide text-[#454857] transition hover:text-[#082B73]"
              >
                Terms of Service
              </a>

              <a
                href="#npci-compliance"
                className="whitespace-nowrap text-[12px] font-medium tracking-wide text-[#454857] transition hover:text-[#082B73]"
              >
                NPCI PPI Compliance
              </a>

              <a
                href="#rbi-guidelines"
                className="whitespace-nowrap text-[12px] font-medium tracking-wide text-[#454857] transition hover:text-[#082B73]"
              >
                RBI Framework Guidelines
              </a>

              <a
                href="#security"
                className="whitespace-nowrap text-[12px] font-medium tracking-wide text-[#454857] transition hover:text-[#082B73]"
              >
                Security & Trust
              </a>
            </nav>

            {/* Grievance Officer */}
            <a
              href="tel:1800120242728"
              className="
                inline-flex
                items-center
                justify-center
                gap-[5px]
                rounded-[4px]
                bg-[#E1E7FB]
                px-[9px]
                py-[5px]
                text-[12px]
                font-medium
                tracking-[0.2px]
                text-[#082B73]
                transition
                hover:bg-[#D2DDF9]
              "
            >
              <Headset size={13} strokeWidth={2} />

              <span>Grievance Officer: 1800-120-BHARAT</span>
            </a>
          </div>
        </div>
>>>>>>> 834a797749995d289311b62321c840cd03af9617
      </div>
    </footer>
  );
}

<<<<<<< HEAD
export default Footerpage;
=======
export default Footer;
>>>>>>> 834a797749995d289311b62321c840cd03af9617
