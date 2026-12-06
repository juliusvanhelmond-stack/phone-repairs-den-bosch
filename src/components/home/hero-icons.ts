import { BadgeCheck, CalendarCheck, Eye, ShieldCheck, SquareParking, Star, Timer, Wrench, Zap, type LucideIcon } from "lucide-react";

/** Icons the shop can pick per homepage point in the CMS (client request 2026-12-06). */
export const HERO_ICONS: Record<string, LucideIcon> = {
  klok: Timer,
  oog: Eye,
  schild: ShieldCheck,
  vinkje: BadgeCheck,
  parkeren: SquareParking,
  kalender: CalendarCheck,
  snel: Zap,
  ster: Star,
  gereedschap: Wrench,
};
