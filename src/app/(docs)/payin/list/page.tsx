import { EndpointDoc } from "@/components/api-docs/endpoint-doc";
import { PageHeader } from "@/components/api-docs/page-header";
import { getEndpoint } from "@/lib/api-catalog";
import { notFound } from "next/navigation";

export default function PayinListPage() {
  const endpoint = getEndpoint("payin-list");
  if (!endpoint) notFound();

  return (
    <div>
      <PageHeader
        eyebrow="Payin · GET"
        title="List payins"
        description="Returns the latest payin records from MongoDB."
      />
      <EndpointDoc endpoint={endpoint} hideHeader />
    </div>
  );
}
