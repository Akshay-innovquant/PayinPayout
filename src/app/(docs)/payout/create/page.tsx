import { EndpointDoc } from "@/components/api-docs/endpoint-doc";
import { PageHeader } from "@/components/api-docs/page-header";
import { getEndpoint } from "@/lib/api-catalog";
import { notFound } from "next/navigation";

export default function PayoutCreatePage() {
  const endpoint = getEndpoint("payout-create");
  if (!endpoint) notFound();

  return (
    <div>
      <PageHeader
        eyebrow="Payout · POST"
        title="Create payout"
        description="Initiate a payout. Use outCome to force success/failed and other HTTP codes."
      />
      <EndpointDoc endpoint={endpoint} hideHeader />
    </div>
  );
}
