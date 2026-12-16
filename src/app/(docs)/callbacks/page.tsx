import { PageHeader } from "@/components/api-docs/page-header";
import { CallbacksPanel } from "@/components/api-docs/callbacks-panel";
import { Badge } from "@/components/ui/badge";

export default function CallbacksPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Webhooks"
        title="Callbacks"
        description="Save webhook URLs, then auto-fire or manually trigger events. Payment page buttons also dispatch these events for the order."
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {(
          [
            "payin.success",
            "payin.failed",
            "payin.expire",
            "payout.success",
            "payout.failed",
          ] as const
        ).map((event) => (
          <Badge key={event} variant="outline" className="font-mono text-[11px]">
            {event}
          </Badge>
        ))}
      </div>

      <CallbacksPanel />
    </div>
  );
}
