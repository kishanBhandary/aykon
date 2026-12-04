import { ErrorStatusShowcase } from "@/components/ErrorStatusShowcase";

export default function UnauthorizedPage() {
  return (
    <ErrorStatusShowcase
      code="401"
      badge="Unauthorized Access"
      title="Sign in with an authorized account."
      description="You do not have permission to view this portal section. Please sign in through the appropriate Member, Volunteer, Donor, or Admin portal."
      isUnauthorized
    />
  );
}
