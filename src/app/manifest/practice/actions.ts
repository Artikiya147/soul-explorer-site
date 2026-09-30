"use server";

import { createClient } from "@/lib/supabase/server";

export async function requestMagicLink(
  _prevState: { sent: boolean; error: string | null },
  formData: FormData
) {
  const email = (formData.get("email") as string | null)?.trim();
  if (!email) return { sent: false, error: "Enter your email." };

  const supabase = await createClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3211";

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${siteUrl}/auth/confirm?next=/manifest/practice`,
    },
  });

  if (error) return { sent: false, error: "Couldn't send the link. Try again in a moment." };
  return { sent: true, error: null };
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
}
