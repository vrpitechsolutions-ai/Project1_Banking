import { ChevronRight } from "lucide-react";

const Breadcrumb = () => {
  return (
    <div className="flex items-center flex-wrap gap-2 text-[11px] text-gray-500 py-4">
      <a href="/" className="text-[#183C86] font-semibold">
        Home
      </a>

      <ChevronRight size={12} />

      <span aria-current="page" className="text-[#183C86] font-semibold">
        Bank Accounts
      </span>
    </div>
  );
};

export default Breadcrumb;
