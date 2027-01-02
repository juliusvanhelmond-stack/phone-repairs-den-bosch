import { ArrowUpRight } from "lucide-react";
import { GoogleMark } from "@/components/contact/google-mark";
import { Button } from "@/components/ui/button";
import { getI18n } from "@/lib/i18n-server";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

/** Starts the route in Google Maps or Apple Maps; with both logos, chosen by Martijn (2027-01-01), everywhere (2027-01-02). */
export async function RouteButtons({ className }: { className?: string }) {
  const { t } = await getI18n();
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      <Button asChild variant="secondary">
        <a href={site.navigateUrl} target="_blank" rel="noopener noreferrer">
          {/* Google asks for its G in full colour on white, also when the button turns green. */}
          <span className="-ml-1 grid size-6 place-items-center rounded-full bg-white">
            <GoogleMark className="size-4" />
          </span>
          {t("Route in Google Maps", "Route in Google Maps")}
          <ArrowUpRight aria-hidden />
        </a>
      </Button>
      <Button asChild variant="secondary" className="group">
        <a href={site.appleNavigateUrl} target="_blank" rel="noopener noreferrer">
          <span
            aria-hidden
            className="-mt-0.5 size-5 bg-ink transition-colors group-hover:bg-white [mask:url(/brand/apple-mark.svg)_center/contain_no-repeat]"
          />
          {t("Route in Apple Kaarten", "Route in Apple Maps")}
          <ArrowUpRight aria-hidden />
        </a>
      </Button>
    </div>
  );
}
