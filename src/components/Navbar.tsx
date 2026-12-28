
import { useState } from "react";
import { Menu, X, Landmark } from "lucide-react";

// ==========================================
// TYPES
// ==========================================

type NavbarProps = {
  activeAuth: "signin" | "signup";
  onSignInClick: () => void;
  onSignUpClick: () => void;
};

type NavLink = {
  name: string;
  href: string;
};

// ==========================================
// NAVIGATION LINKS
// ==========================================

const navLinks: NavLink[] = [
  { name: "E-Commerce", href: "#ecommerce" },
  { name: "Services", href: "#services" },
  { name: "Help", href: "#help" },
  { name: "Offers", href: "#offers" },
];

// ==========================================
// NAVBAR COMPONENT
// ==========================================

function Navbar({
  activeAuth,
  onSignInClick,
  onSignUpClick,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [activeLink, setActiveLink] = useState<string>("");
  const [hoveredLink, setHoveredLink] = useState<string>("");

  // Close mobile menu
  const closeMenu = (): void => {
    setMenuOpen(false);
    setHoveredLink("");
  };

  // Select navigation link
  const handleSelectLink = (
    href: string,
    closeMobileMenu = false
  ): void => {
    setActiveLink(href);

    if (closeMobileMenu) {
      closeMenu();
    }
  };

  // Sign In
  const handleSignIn = (): void => {
    closeMenu();
    onSignInClick();
  };

  // Sign Up
  const handleSignUp = (): void => {
    closeMenu();
    onSignUpClick();
  };

  return (
    <header className="relative z-50 w-full border-b border-gray-200 bg-white shadow-sm">

      {/* =====================================
          MAIN NAVBAR
      ===================================== */}

      <nav
        className="
          mx-auto flex min-h-[64px] max-w-[1450px]
          items-center justify-between gap-4
          px-4 sm:px-8 lg:px-12
        "
      >

        {/* LOGO SECTION */}

        <a
          href="/"
          className="flex min-w-0 items-center gap-2"
          aria-label="Bharat Commerce & Pay Home"
        >
          <div
            className="
              flex h-9 w-9 shrink-0 items-center
              justify-center rounded-lg
              bg-[#123889] text-white
            "
          >
            <Landmark size={23} strokeWidth={2} />
          </div>

          <span
            className="
              text-[13px] font-bold tracking-tight
              text-[#082B73] sm:text-[19px]
            "
          >
            Bharat Commerce & Pay
          </span>
        </a>

        {/* =====================================
            DESKTOP NAVIGATION LINKS
        ===================================== */}

        <div className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link: NavLink) => {
            const isSelected = activeLink === link.href;
            const isHovered = hoveredLink === link.href;

            return (
              <a
                key={link.name}
                href={link.href}
                onClick={() => handleSelectLink(link.href)}
                onPointerEnter={() => setHoveredLink(link.href)}
                onPointerLeave={() => setHoveredLink("")}
                aria-current={isSelected ? "location" : undefined}
                style={{
                  color: isSelected
                    ? "#082B73"
                    : isHovered
                    ? "#2563eb"
                    : "#454857",
                }}
                className="
                  relative leading-tight text-[15px]
                  font-medium transition-colors duration-150
                "
              >
                {link.name}

                <span
                  aria-hidden="true"
                  className={`
                    absolute -bottom-0.5 left-0 h-[2px]
                    rounded-full bg-[#082B73]
                    transition-all duration-300 ease-out
                    ${isSelected || isHovered ? "w-full" : "w-0"}
                  `}
                />
              </a>
            );
          })}
        </div>

        {/* =====================================
            DESKTOP AUTHENTICATION BUTTONS
        ===================================== */}

        <div className="hidden items-center gap-6 lg:flex">

          {/* SIGN IN */}

          <button
            type="button"
            onClick={handleSignIn}
            className={`
              rounded-lg px-6 py-2.5
              text-[14px] font-medium shadow-sm
              transition-all duration-200
              focus-visible:ring-2 focus-visible:ring-blue-400
              ${
                activeAuth === "signin"
                  ? "bg-[#082B73] text-white hover:bg-[#123D89]"
                  : "border border-[#082B73] bg-white text-[#082B73] hover:bg-blue-50"
              }
            `}
          >
            Sign In
          </button>

          {/* SIGN UP */}

          <button
            type="button"
            onClick={handleSignUp}
            className={`
              text-[14px] font-medium text-[#082B73]
              transition-all duration-200 hover:underline
              underline-offset-4
              ${
                activeAuth === "signup"
                  ? "font-semibold underline"
                  : ""
              }
            `}
          >
            Sign Up
          </button>
        </div>

        {/* =====================================
            MOBILE HAMBURGER BUTTON
        ===================================== */}

        <button
          type="button"
          onClick={() => setMenuOpen((previous) => !previous)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          className="
            flex h-10 w-10 shrink-0 items-center
            justify-center rounded-lg border
            border-gray-200 text-[#082B73]
            transition-colors duration-200
            hover:bg-blue-50 lg:hidden
          "
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {/* =====================================
          MOBILE NAVIGATION MENU
      ===================================== */}

      {menuOpen && (
        <div
          id="mobile-navigation"
          className="
            absolute left-0 top-full w-full
            border-b border-gray-200 bg-white
            px-5 py-5 shadow-lg lg:hidden
          "
        >
          <div className="flex flex-col gap-2">

            {/* MOBILE NAVIGATION LINKS */}

            {navLinks.map((link: NavLink) => {
              const isSelected = activeLink === link.href;
              const isHovered = hoveredLink === link.href;

              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => handleSelectLink(link.href, true)}
                  onPointerEnter={() => setHoveredLink(link.href)}
                  onPointerLeave={() => setHoveredLink("")}
                  onTouchStart={() => setHoveredLink(link.href)}
                  aria-current={isSelected ? "location" : undefined}
                  style={{
                    color: isSelected
                      ? "#082B73"
                      : isHovered
                      ? "#2563eb"
                      : "#374151",
                    backgroundColor: isHovered
                      ? "#eff6ff"
                      : "transparent",
                  }}
                  className="
                    relative -mx-2 w-fit rounded-md
                    px-2 py-1.5 leading-tight
                    text-[14px] font-medium
                    transition-colors duration-150
                  "
                >
                  {link.name}

                  <span
                    aria-hidden="true"
                    className={`
                      absolute bottom-0.5 left-2 right-2
                      h-[2px] origin-left rounded-full
                      bg-[#082B73] transition-all duration-300
                      ease-out
                      ${
                        isSelected || isHovered
                          ? "scale-x-100"
                          : "scale-x-0"
                      }
                    `}
                  />
                </a>
              );
            })}

            {/* =====================================
                MOBILE AUTHENTICATION BUTTONS
            ===================================== */}

            <div
              className="
                mt-3 flex flex-wrap items-center gap-3
                border-t border-gray-200 pt-4
              "
            >

              {/* MOBILE SIGN IN */}

              <button
                type="button"
                onClick={handleSignIn}
                className={`
                  rounded-lg px-5 py-2.5
                  text-[13px] font-medium
                  transition-colors duration-200
                  ${
                    activeAuth === "signin"
                      ? "bg-[#082B73] text-white hover:bg-[#123D89]"
                      : "border border-[#082B73] text-[#082B73] hover:bg-blue-50"
                  }
                `}
              >
                Sign In
              </button>

              {/* MOBILE SIGN UP */}

              <button
                type="button"
                onClick={handleSignUp}
                className={`
                  rounded-lg px-5 py-2.5
                  text-[13px] font-medium
                  transition-colors duration-200
                  ${
                    activeAuth === "signup"
                      ? "bg-[#082B73] text-white hover:bg-[#123D89]"
                      : "border border-[#082B73] text-[#082B73] hover:bg-blue-50"
                  }
                `}
              >
                Sign Up
              </button>

            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
