import { Link } from "@tanstack/react-router";
import { SparkleIcon } from "@phosphor-icons/react/dist/csr/Sparkle";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";

export function PromoBanner() {
  return (
    <div className="bg-blue-500 text-white">
      <div className="container mx-auto px-4 md:px-6">
        <Link
          to="/pricing"
          className="flex items-center justify-center gap-2 py-2.5 text-sm hover:opacity-90 transition-opacity"
        >
          <SparkleIcon className="size-4" weight="fill" />
          <span>
            <span className="hidden sm:inline">Get 35% off your first 3 months with code </span>
            <span className="font-semibold">EVALY35</span>
          </span>
          <ArrowRightIcon className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}
