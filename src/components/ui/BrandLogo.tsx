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
    title: "text-[1rem] sm:text-lg tracking-[0.06em]",
    subtitle: "text-[11px] tracking-[0.12em]",
    gap: "gap-2",
  },
  md: {
    emblem: "w-9 h-9 sm:w-10 sm:h-10",
    imgSizes: "40px",
    title: "text-[1.1rem] sm:text-[1.35rem] tracking-[0.06em]",
    subtitle: "text-[11px] tracking-[0.14em]",
    gap: "gap-2.5",
  },
  lg: {
    emblem: "w-12 h-12",
    imgSizes: "48px",
    title: "text-2xl sm:text-3xl tracking-[0.05em]",
    subtitle: "text-[11px] sm:text-xs tracking-[0.16em]",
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
          isLight ? "border border-[#FFC815]/60 bg-[#11100E]" : "border border-[#E4DED2] bg-[#11100E]"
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
            isLight ? "text-white" : "text-[#17140F]"
          }`}
        >
          Sree Velan
        </span>
        <span
          className={`${s.subtitle} whitespace-nowrap mt-0.5 font-medium ${
            isLight ? "text-[#FFC815]" : "text-[#514B42]"
          }`}
        >
          Watch House
        </span>
      </span>
    </span>
  );
}
