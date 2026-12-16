import { EndpointDoc } from "@/components/api-docs/endpoint-doc";
import { PageHeader } from "@/components/api-docs/page-header";
import { getEndpoint } from "@/lib/api-catalog";
import { notFound } from "next/navigation";

export default function PayinGetPage() {
  const endpoint = getEndpoint("payin-get");
  if (!endpoint) notFound();

  return (
    <div>
      <PageHeader
        eyebrow="Payin · GET"
        title="Get payin by id"
        description="Fetch a single payin. Unknown id returns 404."
      />
      <EndpointDoc endpoint={endpoint} hideHeader />
    </div>
  );
}
