"use client";

import Image, { type StaticImageData } from "next/image";
import { DeviceArt } from "@/components/devices/device-art";
import type { DeviceModel } from "@/types/content";
import { useI18n } from "@/components/i18n/locale-provider";
import { cn } from "@/lib/utils";
import android from "@/assets/devices/android.jpg";
import categoryPhone from "@/assets/devices/category-phone.jpg";
import galaxyTab from "@/assets/devices/galaxy-tab.jpg";
import ipad from "@/assets/devices/ipad.jpg";
import ipadHome from "@/assets/devices/ipad-home.jpg";
import iphone from "@/assets/devices/iphone.jpg";
import iphoneHome from "@/assets/devices/iphone-home.jpg";
import iphoneNotch from "@/assets/devices/iphone-notch.jpg";
import iphonePro from "@/assets/devices/iphone-pro.jpg";
import macbook from "@/assets/devices/macbook.jpg";

/**
 * Product-style photos on white, one per device type. They are licensed, unbranded
 * Adobe Stock mockups (docs/image-credits.md): representative of the type, not the
 * exact model, so the alt text says "voorbeeld". Foldables have no suitable photo yet
 * and fall back to the SVG render. A model with its own photo (uploaded in the CMS) shows that instead.
 */
const photos = {
  "iphone-pro": iphonePro,
  iphone,
  "iphone-notch": iphoneNotch,
  "iphone-home": iphoneHome,
  android,
  ipad,
  "ipad-home": ipadHome,
  "galaxy-tab": galaxyTab,
  macbook,
} satisfies Record<string, StaticImageData>;

export type DevicePhotoKey = keyof typeof photos;

type PhotoDevice = Pick<DeviceModel, "brandId" | "name" | "art" | "photo" | "photoCredit">;

export function devicePhotoKey(device: PhotoDevice): DevicePhotoKey | null {
  const apple = device.brandId === "apple";
  switch (device.art) {
    case "laptop":
      return "macbook";
    case "tablet-home-button":
      return "ipad-home";
    case "tablet":
      return apple ? "ipad" : "galaxy-tab";
    case "phone-island":
      return /\bPro\b/.test(device.name) ? "iphone-pro" : "iphone";
    case "phone-notch":
      return apple ? "iphone-notch" : "android";
    case "phone-home-button":
      return "iphone-home";
    case "phone-punch-hole":
      return "android";
    default:
      return null;
  }
}

/** Photo of a device category in the finder; the phone tile uses the client's own visual (2026-11-03). */
export function categoryPhoto(categoryId: string): StaticImageData {
  return categoryId === "laptop" ? macbook : categoryId === "tablet" ? ipad : categoryId === "smartphone" ? categoryPhone : iphone;
}

/** Photo of the device type on white; falls back to the SVG render when there is no photo. */
export function DevicePhoto({
  device,
  sizes,
  className,
  artClassName,
  priority,
  decorative,
}: {
  device: PhotoDevice;
  sizes: string;
  className?: string;
  /** Classes for the SVG fallback. */
  artClassName?: string;
  priority?: boolean;
  /** Set when the device name is already in adjacent text (cards, lists). */
  decorative?: boolean;
}) {
  const { t } = useI18n();
  // The shop's own photo of this model (CMS, client request 2026-10-22): shown as the model itself.
  if (device.photo) {
    return (
      <Image
        src={device.photo}
        width={800}
        height={800}
        alt={decorative ? "" : device.name}
        sizes={sizes}
        priority={priority}
        // Icecat photos keep their white background (licence: no edits): shown as a rounded white tile on the stage.
        className={cn(device.photoCredit === "icecat" ? "h-auto max-h-full w-auto max-w-full rounded-xl" : "h-full w-full object-contain", className)}
      />
    );
  }
  const key = devicePhotoKey(device);
  if (!key) return <DeviceArt art={device.art} title={decorative ? undefined : device.name} className={artClassName} />;
  return (
    <Image
      src={photos[key]}
      alt={decorative ? "" : `${device.name} (${t("voorbeeldafbeelding", "example image")})`}
      sizes={sizes}
      priority={priority}
      className={cn("h-full w-full object-contain", className)}
    />
  );
}
