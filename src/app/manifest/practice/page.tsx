import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { SignInGate } from "./sign-in-gate";
import { PracticeView } from "./practice-view";
import { josefin, mulish, mrsSaintDelafield, caveat } from "./practice-fonts";
import "./practice.css";

export const metadata: Metadata = {
  title: "Your practice · The 12-Month Soul Manifestation Protocol",
  robots: { index: false },
};

export default async function ManifestPracticePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const fontVars = `${josefin.variable} ${mulish.variable} ${mrsSaintDelafield.variable} ${caveat.variable}`;

  return (
    <div className={fontVars}>
      {user ? <PracticeView userId={user.id} email={user.email ?? ""} /> : <SignInGate />}
    </div>
  );
}
