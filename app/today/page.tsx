import { redirect } from "next/navigation";
import TopBar from "@/components/TopBar";
import InterpretFlow from "@/components/InterpretFlow";
import { createClient } from "@/lib/supabase/server";
import { firstNameFromProfile, todayISO } from "@/lib/user";

export default async function TodayPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .single();

  const firstName = firstNameFromProfile(profile?.full_name, user.email);

  return (
    <main className="min-h-dvh">
      <TopBar firstName={firstName} active="today" />
      <InterpretFlow today={todayISO()} />
    </main>
  );
}
