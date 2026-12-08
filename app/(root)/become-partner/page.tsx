import { Suspense } from "react";
import PartnerPage from "@/components/features/partner/partner-page";

// The form reads ?type= to preselect a partner type (the Outlets page links with type=outlet)
export default function BecomePartnerPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <PartnerPage />
    </Suspense>
  );
}
