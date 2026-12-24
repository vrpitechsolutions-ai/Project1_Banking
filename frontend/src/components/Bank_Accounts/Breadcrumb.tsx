import { ChevronRight } from "lucide-react";

const Breadcrumb = () => {
  const items = [
    "Home",
    "My Account",
    "Payment Methods",
    "Bank Accounts",
  ];

  return (
    <div className="flex items-center flex-wrap gap-2 text-[11px] text-gray-500 py-4">

      {items.map((item, index) => (
        <div key={item} className="flex items-center gap-2">

          <span
            className={
              index === items.length - 1
                ? "text-[#183C86] font-semibold"
                : ""
            }
          >
            {item}
          </span>

          {index !== items.length - 1 && (
            <ChevronRight size={12} />
          )}

        </div>
      ))}

    </div>
  );
};

export default Breadcrumb;