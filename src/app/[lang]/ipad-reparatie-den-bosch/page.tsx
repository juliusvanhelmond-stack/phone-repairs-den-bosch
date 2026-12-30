import { AppleLinePage, appleLineMetadata } from "@/components/devices/apple-line-page";

export const generateMetadata = () => appleLineMetadata("tablet");

export default function Page() {
  return <AppleLinePage categoryId="tablet" />;
}
