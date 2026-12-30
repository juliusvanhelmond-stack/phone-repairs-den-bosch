import { ArrowUpRight } from "lucide-react";
import { GoogleMark } from "@/components/contact/google-mark";
import { KiyohLink } from "@/components/contact/kiyoh";
import { TrustindexWidget } from "@/components/contact/trustindex-widget";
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

/**
 * Google score in the top bar, the counterpart of KiyohCompact. The numbers come from the shop's Trustindex badge before
 * each build, so no Trustindex script loads on the page (client's choice 2026-12-29).
 */
export async function GoogleBadge() {
  const { t, score, count } = await loadGoogle();
  const reviews = site.reviews;
  if (!reviews) return null;
  return (
    <a
      href={reviews.url}
      target="_blank"
      rel="noopener noreferrer"
      // Closer together up to 415 px, so both scores with their review counts fit beside each other on every iPhone.
      className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full [background:linear-gradient(rgb(255_255_255/0.1),rgb(255_255_255/0.1)),var(--color-night)] pr-3 pl-2.5 text-white ring-1 ring-white/15 max-[415px]:gap-1.5 max-[415px]:px-2"
    >
      <GoogleMark className="size-5" />
      <span className="flex flex-col leading-none">
        <span className="text-[0.625rem]">Google</span>
        <span className={score ? "mt-0.5 text-base font-extrabold tabular-nums" : "mt-0.5 text-xs font-semibold"}>{score ?? "Reviews"}</span>
      </span>
      {count && (
        <span className="border-l border-white/15 pl-2 text-xs leading-tight tabular-nums max-[415px]:pl-1.5 max-[389px]:hidden">
          {count}
          <span className="block">reviews</span>
        </span>
      )}
      <span className="sr-only">{t("Bekijk onze reviews", "See our reviews")}</span>
    </a>
  );
}

/** Google score with the review carousel, above the Kiyoh reviews. */
export async function GoogleReviews({ className }: { className?: string }) {
  const { t, score, count } = await loadGoogle();
  const reviews = site.reviews;
  if (!reviews?.carouselId) return null;
  return (
    <div className={cn("rounded-[var(--radius-card)] bg-surface p-5 text-ink sm:p-6", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2.5 font-semibold">
          <GoogleMark className="size-7" />
          Google
          {score && <span className="text-title font-extrabold tabular-nums">{score}</span>}
          {count && <span className="text-sm font-normal text-muted">{count} reviews</span>}
        </p>
        <a href={reviews.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-medium text-accent-strong hover:text-accent">
          {t("Alle reviews op Google", "All reviews on Google")}
          <ArrowUpRight className="size-4" aria-hidden />
        </a>
      </div>
      {/* The widget's own styles cannot be set from here, so in the dark theme its colours are inverted (hue turned back)
          and photos and logos are inverted again (client request 2026-10-29). Its own score line is hidden: the same score
          stands above it. The box keeps about the widget's height, so the page does not jump when the reviews arrive. */}
      <div className="mt-4">
        <TrustindexWidget
          widgetId={reviews.carouselId}
          className="min-h-[46rem] motion-safe:not-has-[.ti-widget]:animate-pulse not-has-[.ti-widget]:rounded-2xl not-has-[.ti-widget]:bg-black/10 [&_.ti-widget-header]:!hidden dark:[filter:invert(1)_hue-rotate(180deg)] dark:[&_img]:[filter:invert(1)_hue-rotate(180deg)]"
        />
      </div>
    </div>
  );
}
