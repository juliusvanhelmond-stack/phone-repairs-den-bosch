import { ArrowUpRight } from "lucide-react";
import { GoogleMark } from "@/components/contact/google-mark";
import { KiyohLink } from "@/components/contact/kiyoh";
import { getGoogleSummary } from "@/lib/google-reviews";
import { localeTag } from "@/lib/i18n";
import { getI18n } from "@/lib/i18n-server";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

async function loadGoogle() {
  const { locale, t } = await getI18n();
  const summary = getGoogleSummary();
  const tag = localeTag[locale];
  return {
    t,
    score: summary && new Intl.NumberFormat(tag, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(summary.score),
    count: summary && new Intl.NumberFormat(tag).format(summary.count),
  };
}

/** Compact text links for light surfaces (contact details, device pages). */
export async function ReviewsLink({ className }: { className?: string }) {
  return (
    <span className={cn("flex flex-col gap-2", className)}>
      <GoogleReviewsLink />
      <KiyohLink />
    </span>
  );
}

async function GoogleReviewsLink({ className }: { className?: string }) {
  const { t, score, count } = await loadGoogle();
  const reviews = site.reviews;
  if (!reviews) return null;
  return (
    <a
      href={reviews.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn("inline-flex items-center gap-1.5 font-medium text-accent-strong hover:text-accent", className)}
    >
      <GoogleMark className="size-4" />
      {score
        ? `${reviews.platform} ${score} (${t(`${count} reviews`, `${count} reviews`)})`
        : t(`Reviews op ${reviews.platform}`, `Reviews on ${reviews.platform}`)}
      <ArrowUpRight className="size-4" aria-hidden />
    </a>
  );
}
