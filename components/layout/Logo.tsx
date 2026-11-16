import Image from "next/image";
import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="JobPilot home">
      <Image
        src="/logo.png"
        alt="JobPilot"
        width={99}
        height={34}
        sizes="99px"
        className="h-7 w-auto object-contain"
      />
    </Link>
  );
}
