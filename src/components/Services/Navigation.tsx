
import { useState } from "react";

const navigationItems = [
  { label: "Home", href: "#home" },
  { label: "E-Commerce", href: "#services" },
  { label: "Services", href: "#services" },
  { label: "Financial Services", href: "#checkout" },
  { label: "Gift Cards", href: "#plans" },
  { label: "E-Kart", href: "#services" },
] as const;

export default function Navigation() {
  const [activeItem, setActiveItem] = useState("Services");

  return (
    <nav className="navigation" aria-label="Services navigation">
      {navigationItems.map((item) => {
        const isActive = activeItem === item.label;

        return (
          <a
            key={item.label}
            className={isActive ? "active" : undefined}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            onClick={() => setActiveItem(item.label)}
          >
            {item.label}
            {item.label === "Services" && (
              <span className="nav-hub-badge">HUB</span>
            )}
          </a>
        );
      })}
    </nav>
  );
}
