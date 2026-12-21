import Image from "next/image";

interface BrandLogoProps {
  tone?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZES = {
  sm: {
    emblem: "w-8 h-8",
    imgSizes: "32px",
    title: "text-[1rem] sm:text-lg tracking-[0.12em]",
    subtitle: "text-[7px] tracking-[0.28em]",
    gap: "gap-2",
  },
  md: {
    emblem: "w-9 h-9 sm:w-10 sm:h-10",
    imgSizes: "40px",
    title: "text-[1.1rem] sm:text-2xl tracking-[0.14em]",
    subtitle: "text-[7.5px] sm:text-[8.5px] tracking-[0.3em]",
    gap: "gap-2.5",
  },
  lg: {
    emblem: "w-12 h-12",
    imgSizes: "48px",
    title: "text-2xl sm:text-3xl tracking-[0.12em]",
    subtitle: "text-[9px] sm:text-[10px] tracking-[0.32em]",
    gap: "gap-3.5",
  },
} as const;

export function BrandLogo({ tone = "dark", size = "md", className = "" }: BrandLogoProps) {
  const s = SIZES[size];
  const isLight = tone === "light";

  return (
    <span className={`inline-flex items-center ${s.gap} leading-none min-w-0 ${className}`}>
      <span
        className={`relative ${s.emblem} rounded-full overflow-hidden shrink-0 ${
          isLight ? "border border-[#E0A526]/80 bg-[#111111]" : "border border-[#E6E6E6] bg-[#111111]"
        }`}
      >
        <Image
          src="/images/sree-velan-emblem.jpg"
          alt="Sree Velan Watch House"
          fill
          sizes={s.imgSizes}
          className="object-cover"
        />
      </span>
      <span className="flex flex-col items-center text-center">
        <span
          className={`font-editorial ${s.title} font-bold uppercase whitespace-nowrap ${
            isLight ? "text-white" : "text-[#111111]"
          }`}
        >
          Sree Velan
        </span>
        <span
          className={`${s.subtitle} uppercase whitespace-nowrap mt-0.5 font-medium ${
            isLight ? "text-[#E0A526]" : "text-[#6B6B6B]"
          }`}
        >
          Watch House
        </span>
      </span>
    </span>
  );
}
