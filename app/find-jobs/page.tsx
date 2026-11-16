import { ProtectedPlaceholder } from "@/components/auth/ProtectedPlaceholder";
import { requireAuthenticatedUser } from "@/lib/require-auth";

export const instant = false;

export default async function FindJobsPage() {
  await requireAuthenticatedUser();

  return (
    <ProtectedPlaceholder
      title="Find Jobs"
      description="Job discovery will be available after your profile is set up."
    />
  );
}
