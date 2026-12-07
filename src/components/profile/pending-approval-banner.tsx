import { Clock } from "lucide-react";
import { Container } from "@/components/ui/layout";

/**
 * Shown above a profile that is waiting for approval, to the people who can see it
 * (its owner and the team). It disappears by itself: once the profile is approved the
 * page no longer asks for it.
 */
export function PendingApprovalBanner() {
  return (
    <div
      role="status"
      className="border-b border-red-700 bg-red-600 py-3.5 text-white"
    >
      <Container className="flex items-start gap-3">
        <Clock aria-hidden className="mt-0.5 size-5 shrink-0" />
        <p className="text-sm leading-relaxed">
          <strong className="font-bold">Waiting for approval</strong>
          {" — "}Your business profile is currently under review. This listing
          is only visible to you and will become publicly available once
          approved by our team.
        </p>
      </Container>
    </div>
  );
}
