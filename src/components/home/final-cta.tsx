import Image from "next/image";
import ctaPhoto from "@/assets/photos/martijn-diagnostics.jpg";
import { ContactActions } from "@/components/contact/contact-actions";
import { TextIn } from "@/components/motion/text-in";
import { getI18n } from "@/lib/i18n-server";
import { tidy } from "@/lib/utils";

export async function FinalCta({
  title,
  body,
  message,
  quick = true,
}: {
  title?: string;
  body?: string;
  /** Prefilled WhatsApp message. */
  message?: string;
  /** "Within 30 minutes" holds for phones only: false for tablets, MacBooks, the Switch and longer jobs. */
  quick?: boolean;
}) {
  const { t } = await getI18n();
  title ??= t("Wil je je toestel laten repareren?", "Would you like to have your device repaired?");
  body ??= quick
    ? t(
        "Stuur me een WhatsApp of bel voor een afspraak. De meeste reparaties zijn binnen 30 minuten klaar, terwijl je meekijkt.",
        "Send me a WhatsApp or call for an appointment. Most repairs are done within 30 minutes while you watch.",
      )
    : t("Stuur me een WhatsApp of bel voor een afspraak.", "Send me a WhatsApp or call for an appointment.");
  return (
    <section className="px-4 pb-10 sm:px-6 lg:px-8 lg:pb-14">
        <div className="relative isolate mx-auto max-w-[76rem] overflow-hidden rounded-[var(--radius-panel)] bg-night px-6 py-16 text-center sm:px-12 lg:py-24">
          <Image
            src={ctaPhoto}
            alt=""
            fill
            placeholder="blur"
            sizes="(min-width: 1280px) 76rem, 100vw"
            className="-z-20 object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgb(34_34_34/0.7),rgb(34_34_34/0.88))]" aria-hidden />
          <TextIn>
            <h2 className="mx-auto max-w-2xl text-headline font-semibold text-balance text-white">{tidy(title)}</h2>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-pretty text-neutral-300">{tidy(body)}</p>
          </TextIn>
          <ContactActions tone="dark" message={message} className="mt-10 flex flex-col items-center [&>div]:justify-center" />
        </div>
    </section>
  );
}
