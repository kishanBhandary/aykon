import { ErrorStatusShowcase } from "@/components/ErrorStatusShowcase";

export default function NotFoundPage() {
  return (
    <ErrorStatusShowcase
      code="404"
      badge="Page Not Found"
      title="This path hasn't been planted yet."
      description="The page you are looking for may have been moved or does not exist. Return to the AYKON Foundation Trust (R) home page or explore our active initiatives."
    />
  );
}
