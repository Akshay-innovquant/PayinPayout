import { EndpointDoc } from "@/components/api-docs/endpoint-doc";
import { PageHeader } from "@/components/api-docs/page-header";
import { getEndpoint } from "@/lib/api-catalog";
import { notFound } from "next/navigation";

export default function PayinCreatePage() {
  const endpoint = getEndpoint("payin-create");
  if (!endpoint) notFound();

  return (
    <div>
      <PageHeader
        eyebrow="Payin · POST"
        title="Create payin"
        description="Initiate a payin. Response HTTP status is controlled by outCome."
      />
      <EndpointDoc endpoint={endpoint} hideHeader />
    </div>
  );
}
