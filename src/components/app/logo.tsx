import Image from "next/image";
import { cn } from "@/lib/utils";

export function LogoMark({
  size = 28,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={cn("relative inline-block shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <Image
        src="/tbn-studio-logo.svg"
        alt="TBN Studio"
        width={size}
        height={size}
        priority
        className="block size-full object-contain"
      />
    </span>
  );
}
