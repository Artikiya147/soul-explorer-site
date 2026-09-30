import { createClient } from "./supabase/client";

export type Milestone = { id: string; text: string };

export type Blueprint = {
  anchorsSeen?: boolean;
  where?: string;
  who?: string;
  doing?: string;
  feel?: string;
  milestones?: Milestone[];
  inkLocation?: string;
  inkAmount?: string;
  inkEmotion?: string;
  inkPeople?: string;
  inkDetails?: string;
  inkStatement?: string;
  inkCustom?: boolean;
};

export type Profile = {
  startDate: string;
  blueprint: Blueprint;
};

export type SessionEntry = {
  id: string;
  day: string;
  focus: string | null;
  emotion: string | null;
  intensity: number | null;
  action: string | null;
  actionDone: boolean;
  createdAt: string;
};

type ProfileRow = {
  start_date: string;
  blueprint: Blueprint;
};

type SessionRow = {
  id: string;
  day: string;
  focus: string | null;
  emotion: string | null;
  intensity: number | null;
  action: string | null;
  action_done: boolean;
  created_at: string;
};

function fromSessionRow(row: SessionRow): SessionEntry {
  return {
    id: row.id,
    day: row.day,
    focus: row.focus,
    emotion: row.emotion,
    intensity: row.intensity,
    action: row.action,
    actionDone: row.action_done,
    createdAt: row.created_at,
  };
}

export async function profileGet(userId: string): Promise<Profile> {
  const supabase = createClient();
  const { data } = await supabase
    .from("manifestation_profiles")
    .select("start_date, blueprint")
    .eq("user_id", userId)
    .maybeSingle<ProfileRow>();

  if (data) return { startDate: data.start_date, blueprint: data.blueprint ?? {} };

  // First visit: create the row so start_date is fixed from here on.
  const today = new Date().toISOString().slice(0, 10);
  await supabase
    .from("manifestation_profiles")
    .insert({ user_id: userId, start_date: today, blueprint: {} });
  return { startDate: today, blueprint: {} };
}

export async function blueprintSave(userId: string, blueprint: Blueprint): Promise<void> {
  const supabase = createClient();
  await supabase
    .from("manifestation_profiles")
    .update({ blueprint, updated_at: new Date().toISOString() })
    .eq("user_id", userId);
}

export async function sessionsGet(userId: string, limit = 60): Promise<SessionEntry[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from("manifestation_sessions")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);
  return ((data ?? []) as SessionRow[]).map(fromSessionRow);
}

export async function sessionAdd(
  userId: string,
  entry: { focus?: string; emotion?: string; intensity?: number; action?: string; actionDone?: boolean }
): Promise<SessionEntry> {
  const supabase = createClient();
  const { data } = await supabase
    .from("manifestation_sessions")
    .insert({
      user_id: userId,
      focus: entry.focus ?? null,
      emotion: entry.emotion ?? null,
      intensity: entry.intensity ?? null,
      action: entry.action ?? null,
      action_done: entry.actionDone ?? false,
    })
    .select("*")
    .single<SessionRow>();
  return fromSessionRow(data as SessionRow);
}

export async function sessionMarkDone(id: string): Promise<void> {
  const supabase = createClient();
  await supabase.from("manifestation_sessions").update({ action_done: true }).eq("id", id);
}

export async function exportBackup(userId: string): Promise<string> {
  const [profile, sessions] = await Promise.all([profileGet(userId), sessionsGet(userId, 1000)]);
  return JSON.stringify({ exportedAt: new Date().toISOString(), profile, sessions }, null, 2);
}
