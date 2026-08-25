import { supabase } from "./supabase";

function centerCodeToEmail(centerCode: string): string {
  return `${centerCode.toLowerCase().replace(/-/g, "")}@centers.replast.internal`;
}

export async function signInWithCenterCode(
  centerCode: string,
  passcode: string,
) {
  const email = centerCodeToEmail(centerCode.trim());
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password: passcode,
  });
  return { data, error };
}

export async function signOut() {
  await supabase.auth.signOut();
}
