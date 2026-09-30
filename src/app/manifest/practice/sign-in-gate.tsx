"use client";

import { useActionState } from "react";
import { requestMagicLink } from "./actions";

export function SignInGate() {
  const [state, action, pending] = useActionState(requestMagicLink, {
    sent: false,
    error: null,
  });

  return (
    <div className="mp-gate">
      <div className="mp-gate-box">
        <p className="label">The 12-Month Soul Manifestation Protocol</p>
        <h1>Open your practice</h1>
        {state.sent ? (
          <p className="mp-gate-sent">
            Check your email — we&apos;ve sent a link to sign in. It&apos;ll bring you
            straight back here, on any device.
          </p>
        ) : (
          <>
            <p className="mp-gate-hint">
              Your sessions and journal are saved to your own account, so they&apos;re
              always there — on your phone tonight, your laptop tomorrow. Enter your
              email and we&apos;ll send you a sign-in link, no password needed.
            </p>
            <form action={action} className="mp-gate-form">
              <input
                type="email"
                name="email"
                placeholder="you@email.com"
                required
                autoFocus
                className="inp"
              />
              {state.error && <p className="mp-gate-error">{state.error}</p>}
              <button type="submit" className="btn btn-primary" disabled={pending}>
                {pending ? "Sending…" : "Send my sign-in link"}
              </button>
            </form>
            <p className="mp-gate-note">
              Already bought the guidebook? Use the same email you checked out with.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
