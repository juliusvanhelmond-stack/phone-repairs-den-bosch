import { LegalPage, legalMetadata } from "@/components/landing/legal-page";

export const metadata = legalMetadata("privacyverklaring");

export default function Page() {
  return <LegalPage id="privacyverklaring" />;
}
