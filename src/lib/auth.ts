import { createClient } from "@/utils/supabase/server";

export async function getAdminUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || user.user_metadata?.role !== "admin") {
    return null;
  }

  return user;
}

export async function assertAdmin() {
  const user = await getAdminUser();
  if (!user) {
    throw new Error("غير مصرح لك بتنفيذ هذا الإجراء");
  }
  return user;
}
