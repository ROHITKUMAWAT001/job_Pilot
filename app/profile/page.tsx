import { ProtectedPlaceholder } from "@/components/auth/ProtectedPlaceholder";
import { requireAuthenticatedUser } from "@/lib/require-auth";

export const instant = false;

export default async function ProfilePage() {
  await requireAuthenticatedUser();

  return (
    <ProtectedPlaceholder
      title="Profile"
      description="Your profile setup will be available in the next phase."
    />
  );
}
