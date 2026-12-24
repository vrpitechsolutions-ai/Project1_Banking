type BrandLogoProps = {
  compact?: boolean;
};

export function BrandSymbol() {
  return (
    <span className="relative block h-5 w-5 shrink-0 overflow-hidden">
      <img
        src="/bharat-commerce-logo.webp"
        alt=""
        aria-hidden="true"
        className="absolute left-[-5.4px] top-[-9.9px] h-[38.4px] w-[76.8px] max-w-none"
      />
    </span>
  );
}

function BrandLogo({ compact = false }: BrandLogoProps) {
  return (
    <span
      className={`relative block shrink-0 overflow-hidden ${
        compact
          ? "h-7 w-[90px]"
          : "h-8 w-[104px] sm:h-10 sm:w-[130px] md:h-[50px] md:w-[163px] lg:h-[58px] lg:w-[190px]"
      }`}
    >
      <img
        src="/bharat-commerce-logo.webp"
        alt="Bharat Commerce"
        className={`absolute left-1/2 top-1/2 h-auto max-w-none -translate-x-1/2 -translate-y-1/2 object-contain ${
          compact
            ? "w-[60px]"
            : "w-[75px] sm:w-[152px] md:w-[190px] lg:w-[220px]"
        }`}
      />
    </span>
  );
}

export default BrandLogo;
