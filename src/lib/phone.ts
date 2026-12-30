import { z } from "zod";
import type { Translate } from "@/lib/i18n";

/** Phone numbers as people type them: "(073) 822 0013", "06.12.34.56.78", "+31 (0)6 12345678", "073/8220013". */
export function isPhone(value: string) {
  const digits = value.replace(/[\s()./-]/g, "");
  return /^(?:(?:\+31|0031)0?|0)[1-9]\d{8}$|^(?:\+|00)(?!31)[1-9]\d{7,14}$/.test(digits);
}

/** The phone field of every form. */
export const phoneSchema = (t: Translate) =>
  z
    .string()
    .trim()
    .refine(
      isPhone,
      t(
        "Dit nummer klopt niet. Typ het zoals 06 12345678 of 073 8220013.",
        "This number is not right. Type it like 06 12345678, or +44 7911 123456 for a number abroad.",
      ),
    );
