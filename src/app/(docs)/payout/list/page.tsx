import { EndpointDoc } from "@/components/api-docs/endpoint-doc";
import { PageHeader } from "@/components/api-docs/page-header";
import { getEndpoint } from "@/lib/api-catalog";
import { notFound } from "next/navigation";

export default function PayoutListPage() {
  const endpoint = getEndpoint("payout-list");
  if (!endpoint) notFound();

  return (
    <div>
      <PageHeader
        eyebrow="Payout · GET"
        title="List payouts"
        description="Returns the latest payout records from MongoDB."
      />
      <EndpointDoc endpoint={endpoint} hideHeader />
    </div>
  );
}
