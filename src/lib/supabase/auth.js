import { supabase } from "./client";

// Verify whether current authenticated user is listed in public.admins
export async function checkIsAdmin() {
  if (!supabase) return true;
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.user) return false;

    const { data, error } = await supabase
      .from("admins")
      .select("id")
      .eq("id", session.user.id)
      .maybeSingle();

    return !error && !!data;
  } catch {
    return false;
  }
}

export async function signInAdmin(email, password) {
  if (!supabase) throw new Error("Supabase credentials not configured.");
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data;
}

export async function signOutAdmin() {
  if (!supabase) return;
  await supabase.auth.signOut();
}
