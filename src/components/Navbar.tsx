import { useState } from "react";
import { Menu, X, Landmark } from "lucide-react";
 
// TypeScript type for navigation links
type NavLink = {
  name: string;
  href: string;
};
 
// Props for switching between Sign In and Sign Up
type NavbarProps = {
  activeAuth: "signin" | "signup";
  onSignInClick: () => void;
  onSignUpClick: () => void;
};
 
// Navigation links
const navLinks: NavLink[] = [
  {
    name: "E-Commerce",
    href: "#ecommerce",
  },
  {
    name: "Services",
    href: "#services",
  },
  {
    name: "Help",
    href: "#help",
  },
  {
    name: "Offers",
    href: "#offers",
  },
];
 
function Navbar({ activeAuth, onSignInClick, onSignUpClick }: NavbarProps) {
  // Mobile menu state
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
 
  // Selected / clicked link state
  const [activeLink, setActiveLink] = useState<string>("");
 
  // Hovered / held link state
  const [hoveredLink, setHoveredLink] = useState<string>("");
 
  // Close mobile menu
  const closeMenu = (): void => {
    setMenuOpen(false);
    setHoveredLink("");
  };
 
  // Handle selecting a nav link
  const handleSelectLink = (href: string, closeMobileMenu = false): void => {
    setActiveLink(href);
    if (closeMobileMenu) {
      closeMenu();
    }
  };
 
  // Handle Sign In click
  const handleSignIn = (closeMobileMenu = false): void => {
    onSignInClick();
    if (closeMobileMenu) {
      closeMenu();
    }
  };
 
  // Handle Sign Up click
  const handleSignUp = (closeMobileMenu = false): void => {
    onSignUpClick();
    if (closeMobileMenu) {
      closeMenu();
    }
  };
 
  const isSignIn = activeAuth === "signin";
  const isSignUp = activeAuth === "signup";
 
  return (
    <header className="relative z-50 w-full border-b border-gray-200 bg-white shadow-sm">
      {/* MAIN NAVBAR */}
      <nav
        className="
          mx-auto
          flex
          min-h-[64px]
          max-w-[1450px]
          items-center
          justify-between
          gap-4
          px-4
          sm:px-8
          lg:px-12
        "
      >
        {/* LOGO SECTION */}
        <a
          href="/"
          className="flex min-w-0 items-center gap-2"
          aria-label="Bharat Commerce & Pay Home"
        >
          {/* LOGO ICON */}
          <div
            className="
              flex
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              rounded-lg
              bg-[#123889]
              text-white
            "
          >
            <Landmark size={23} strokeWidth={2} />
          </div>
 
          {/* BRAND NAME */}
          <span
            className="
              text-[13px]
              font-bold
              tracking-tight
              text-[#082B73]
              sm:text-[19px]
            "
          >
            Bharat Commerce & Pay
          </span>
        </a>
 
        {/* DESKTOP NAVIGATION LINKS */}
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
                onPointerDown={() => setHoveredLink(link.href)}
                aria-current={isSelected ? "page" : undefined}
                style={{
                  color: isSelected
                    ? "#082B73"
                    : isHovered
                    ? "#2563eb"
                    : "#454857",
                }}
                className="
                  relative
                  leading-tight
                  text-[15px]
                  font-medium
                  transition-colors
                  duration-150
                "
              >
                {link.name}
 
                {/* UNDERLINE — ON HOVER AND AFTER CLICK */}
                <span
                  aria-hidden="true"
                  className={`
                    absolute
                    -bottom-0.5
                    left-0
                    h-[2px]
                    rounded-full
                    bg-[#082B73]
                    transition-all
                    duration-300
                    ease-out
                    ${isSelected || isHovered ? "w-full" : "w-0"}
                  `}
                />
              </a>
            );
          })}
        </div>
 
        {/* DESKTOP AUTHENTICATION BUTTONS */}
        <div className="hidden items-center gap-6 lg:flex">
          <a
            href="#signin"
            onClick={(e) => {
              e.preventDefault();
              handleSignIn();
            }}
            aria-current={isSignIn ? "page" : undefined}
            className={
              isSignIn
                ? "rounded-lg bg-[#082B73] px-6 py-2.5 text-[14px] font-medium text-white shadow-sm transition-all duration-200 hover:bg-[#123D89] focus-visible:ring-2 focus-visible:ring-blue-400"
                : "text-[14px] font-medium text-[#082B73] transition-all duration-200 hover:underline underline-offset-4"
            }
          >
            Sign In
          </a>
 
          <a
            href="#signup"
            onClick={(e) => {
              e.preventDefault();
              handleSignUp();
            }}
            aria-current={isSignUp ? "page" : undefined}
            className={
              isSignUp
                ? "rounded-lg bg-[#082B73] px-6 py-2.5 text-[14px] font-medium text-white shadow-sm transition-all duration-200 hover:bg-[#123D89] focus-visible:ring-2 focus-visible:ring-blue-400"
                : "text-[14px] font-medium text-[#082B73] transition-all duration-200 hover:underline underline-offset-4"
            }
          >
            Sign Up
          </a>
        </div>
 
        {/* MOBILE HAMBURGER BUTTON */}
        <button
          type="button"
          onClick={() => {
            setMenuOpen((previous: boolean) => !previous);
          }}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          className="
            flex
            h-10
            w-10
            shrink-0
            items-center
            justify-center
            rounded-lg
            border
            border-gray-200
            text-[#082B73]
            transition-colors
            duration-200
            hover:bg-blue-50
            lg:hidden
          "
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>
 
      {/* MOBILE NAVIGATION MENU */}
      {menuOpen && (
        <div
          id="mobile-navigation"
          className="
            absolute
            left-0
            top-full
            w-full
            border-b
            border-gray-200
            bg-white
            px-5
            py-5
            shadow-lg
            lg:hidden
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
                  onPointerDown={() => setHoveredLink(link.href)}
                  onPointerMove={() => setHoveredLink(link.href)}
                  onTouchStart={() => setHoveredLink(link.href)}
                  aria-current={isSelected ? "page" : undefined}
                  style={{
                    color: isSelected
                      ? "#082B73"
                      : isHovered
                      ? "#2563eb"
                      : "#374151",
                    backgroundColor: isHovered ? "#eff6ff" : "transparent",
                  }}
                  className="
                    relative
                    w-fit
                    rounded-md
                    px-2
                    py-1.5
                    -mx-2
                    leading-tight
                    text-[14px]
                    font-medium
                    transition-colors
                    duration-150
                  "
                >
                  {link.name}
 
                  {/* MOBILE UNDERLINE — ON HOVER/TOUCH AND AFTER CLICK */}
                  <span
                    aria-hidden="true"
                    className={`
                      absolute
                      bottom-0.5
                      left-2
                      right-2
                      h-[2px]
                      rounded-full
                      bg-[#082B73]
                      transition-all
                      duration-300
                      ease-out
                      ${isSelected || isHovered ? "scale-x-100" : "scale-x-0"}
                      origin-left
                    `}
                  />
                </a>
              );
            })}
 
            {/* MOBILE AUTHENTICATION BUTTONS */}
            <div
              className="
                mt-3
                flex
                flex-wrap
                items-center
                gap-3
                border-t
                border-gray-200
                pt-4
              "
            >
              <a
                href="#signin"
                aria-current={isSignIn ? "page" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleSignIn(true);
                }}
                className={
                  isSignIn
                    ? "rounded-lg bg-[#082B73] px-5 py-2.5 text-[13px] font-medium text-white transition-colors duration-200 hover:bg-[#123D89]"
                    : "rounded-lg border border-[#082B73] px-5 py-2.5 text-[13px] font-medium text-[#082B73] transition-colors duration-200 hover:bg-blue-50"
                }
              >
                Sign In
              </a>
 
              <a
                href="#signup"
                aria-current={isSignUp ? "page" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleSignUp(true);
                }}
                className={
                  isSignUp
                    ? "rounded-lg bg-[#082B73] px-5 py-2.5 text-[13px] font-medium text-white transition-colors duration-200 hover:bg-[#123D89]"
                    : "rounded-lg border border-[#082B73] px-5 py-2.5 text-[13px] font-medium text-[#082B73] transition-colors duration-200 hover:bg-blue-50"
                }
              >
                Sign Up
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
 
export default Navbar;
 