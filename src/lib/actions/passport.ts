"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCredentialRepository } from "@/lib/credentials/store";
import { resolveCurrentPaymentActor } from "@/lib/payments/store";

export interface PassportActionState {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
}

const passportUpdateSchema = z.object({
  passportVisibility: z.enum(["private", "unlisted", "public"]),
  passportSlug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9-]{4,40}$/,
      "Use 4–40 lowercase letters, numbers, or hyphens for your Passport URL slug."
    ),
});

export async function updatePassportSettingsAction(
  _prevState: PassportActionState,
  formData: FormData
): Promise<PassportActionState> {
  const parsed = passportUpdateSchema.safeParse({
    passportVisibility: String(formData.get("passportVisibility") ?? "private"),
    passportSlug: String(formData.get("passportSlug") ?? ""),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: "Please review your Digital Skills Passport settings.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const actor = await resolveCurrentPaymentActor();
  if (!actor) {
    return {
      ok: false,
      message: "Please sign in to update your Digital Skills Passport.",
    };
  }

  try {
    const updated = await getCredentialRepository().updatePassportVisibility(
      actor.userId,
      parsed.data.passportVisibility,
      parsed.data.passportSlug
    );

    revalidatePath("/passport");
    revalidatePath("/dashboard");
    revalidatePath("/account");
    revalidatePath(`/passport/${updated.passportSlug}`);

    return {
      ok: true,
      message: `Digital Skills Passport updated (${updated.passportVisibility}).`,
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error
          ? err.message
          : "Unable to update Digital Skills Passport.",
    };
  }
}
