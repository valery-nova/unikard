import { cn } from "@/lib/utils";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  centered?: boolean;
  className?: string;
}

export function BrandLogo({
  size = "md",
  showTagline = false,
  centered = false,
  className,
}: BrandLogoProps) {
  const boxSize =
    size === "sm"
      ? "h-8 w-8 rounded-xl"
      : size === "lg"
        ? "h-16 w-16 rounded-2xl"
        : "h-10 w-10 rounded-xl";
  const textSize = size === "sm" ? "text-sm" : size === "lg" ? "text-2xl" : "text-base";

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2.5",
        centered && "flex-col text-center",
        className
      )}
    >
      <div className="relative shrink-0 rounded-2xl bg-gradient-to-br from-electric to-mint p-[1.5px] shadow-[0_0_26px_rgba(103,87,245,0.4)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/unikard-logo.jpg"
          alt="UK UNIKARD"
          className={cn("object-cover object-top", boxSize)}
        />
      </div>

      <div className="leading-none">
        <span className={cn("font-extrabold tracking-[0.14em] text-cloud", textSize)}>
          UNIKARD
        </span>
        {showTagline && (
          <p className="mt-1.5 text-xs font-medium tracking-normal text-mint">
            Your identity. Always with you.
          </p>
        )}
      </div>
    </div>
  );
}
