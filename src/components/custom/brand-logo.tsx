import Image from "next/image";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  variant?: "full" | "mark";
  className?: string;
};

export function BrandLogo({ variant = "full", className }: BrandLogoProps) {
  if (variant === "mark") {
    return (
      <Image
        src="/brand/neuraltrace-logo.svg"
        alt="NeuralTrace"
        width={51}
        height={40}
        priority
        className={cn("h-6 w-auto shrink-0 object-contain", className)}
      />
    );
  }

  return (
    <>
      <Image
        src="/brand/neuraltrace-full-dark.svg"
        alt="NeuralTrace"
        width={222}
        height={41}
        priority
        className={cn("block h-6 w-auto shrink-0 object-contain dark:hidden", className)}
      />
      <Image
        src="/brand/neuraltrace-full-light.svg"
        alt="NeuralTrace"
        width={222}
        height={41}
        priority
        className={cn("hidden h-6 w-auto shrink-0 object-contain dark:block", className)}
      />
    </>
  );
}
