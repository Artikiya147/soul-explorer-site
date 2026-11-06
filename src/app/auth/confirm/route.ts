import { type EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Generic customer-facing magic-link confirm — separate from
// /admin/auth/confirm (Alessandra's own admin sign-in), since the default
// redirect and failure destination differ per feature. `next` decides
// where a signed-in customer lands, e.g. /manifest/practice.
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const token_hash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = searchParams.get("next") ?? "/";

  const supabase = await createClient();

  // Supabase's hosted /auth/v1/verify link (the one actually sent by the
  // default email templates) redirects back here with a PKCE `code`, not
  // the `token_hash`/`type` pair — those only arrive if a template is
  // customized to call verifyOtp directly. Handle both.
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) redirect(next);
  } else if (token_hash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash });
    if (!error) redirect(next);
  }

  redirect(`${next}?authError=1`);
}
