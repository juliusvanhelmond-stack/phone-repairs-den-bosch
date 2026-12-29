import { LegalPage, legalMetadata } from "@/components/landing/legal-page";

export const metadata = legalMetadata("algemene-voorwaarden");

export default function Page() {
  return <LegalPage id="algemene-voorwaarden" />;
}
