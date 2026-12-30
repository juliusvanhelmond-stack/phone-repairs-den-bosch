import { AppleLinePage, appleLineMetadata } from "@/components/devices/apple-line-page";

export const generateMetadata = () => appleLineMetadata("laptop");

export default function Page() {
  return <AppleLinePage categoryId="laptop" />;
}
