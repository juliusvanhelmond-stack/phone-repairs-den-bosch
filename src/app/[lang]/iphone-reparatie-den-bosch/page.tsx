import { AppleLinePage, appleLineMetadata } from "@/components/devices/apple-line-page";

export const generateMetadata = () => appleLineMetadata("smartphone");

export default function Page() {
  return <AppleLinePage categoryId="smartphone" />;
}
