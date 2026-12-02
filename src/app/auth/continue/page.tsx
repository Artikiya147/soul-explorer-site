import type { Metadata } from "next";
import "../../manifest/practice/practice.css";

export const metadata: Metadata = {
  title: "Confirm it's you · Soul Explorer",
  robots: { index: false },
};

// Interstitial click-through for every magic-link / confirm-signup email in
// this app. Supabase's auth links are single-use — if an email provider's
// security scanner "visits" a link to check it's safe (common with
// corporate/enterprise mail gateways), it silently burns the one-time code
// before the real person ever clicks, and they land back on a sign-in form
// with no explanation. Supabase's own documented workaround: never put the
// real verify link directly in the email — point the email here instead
// (flat token_hash/type/next params, same shape as Supabase's own documented
// /auth/confirm pattern, just swapping in this page as the destination so no
// URL has to be nested/escaped inside another), and require one real human
// tap before the actual verify request ever fires. Scanners fetch the
// email's own link but don't go on to click a button on the page it leads to.
export default async function AuthContinuePage({
  searchParams,
}: {
  searchParams: Promise<{ token_hash?: string; type?: string; next?: string }>;
}) {
  const { token_hash, type, next } = await searchParams;
  const ready = Boolean(token_hash && type);

  const confirmUrl = ready
    ? `/auth/confirm?${new URLSearchParams({
        token_hash: token_hash!,
        type: type!,
        ...(next ? { next } : {}),
      }).toString()}`
    : null;

  return (
    <div className="mp-gate">
      <div className="mp-gate-box">
        <p className="label">Soul Explorer</p>
        <h1>Confirm it&apos;s you</h1>
        {confirmUrl ? (
          <>
            <p className="mp-gate-hint">
              For your security, this link needs one real tap to finish signing you
              in — tap the button below.
            </p>
            <a href={confirmUrl} className="btn btn-primary">
              Continue to sign in
            </a>
          </>
        ) : (
          <p className="mp-gate-error">
            This link looks incomplete. Please request a new sign-in email and try
            again.
          </p>
        )}
      </div>
    </div>
  );
}
