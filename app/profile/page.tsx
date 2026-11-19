import { redirect } from "next/navigation";
import { connection } from "next/server";

import { Navbar } from "@/components/layout/Navbar";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { createInsforgeServer } from "@/lib/insforge-server";
import { parseProfileRow } from "@/lib/profile";

export const instant = false;

export default async function ProfilePage() {
  await connection();

  const insforge = await createInsforgeServer();
  const { data: userData, error: userError } =
    await insforge.auth.getCurrentUser();

  if (userError || !userData.user) {
    redirect("/login");
  }

  const { data: profileData, error: profileError } = await insforge
    .database.from("profiles")
    .select(
      "id, full_name, email, phone, location, current_title, experience_level, years_experience, skills, industries, work_experience, education, job_titles_seeking, remote_preference, preferred_locations, salary_expectation, cover_letter_tone, linkedin_url, portfolio_url, work_authorization, resume_pdf_url, resume_pdf_key, is_complete, completion_percentage, missing_fields",
    )
    .eq("id", userData.user.id)
    .maybeSingle();

  const profile = parseProfileRow(profileData);
  const loadError = profileError
    ? "We could not load your profile. Please refresh and try again."
    : profileData && !profile
      ? "Your profile data could not be read. Please contact support."
      : undefined;

  if (profileError) {
    console.error("[profile] profile read failed", profileError);
  }

  return (
    <main className="min-h-screen bg-background">
      <Navbar showLogout />
      <section className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-[960px] space-y-5">
          <ProfileForm
            initialProfile={profile}
            userEmail={userData.user.email ?? ""}
            loadError={loadError}
          />
        </div>
      </section>
    </main>
  );
}
