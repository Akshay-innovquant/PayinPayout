import { Badge } from "@/components/ui/badge";
import { CodeBlock } from "@/components/code-block";
import { TryItPanel } from "@/components/api-docs/try-it-panel";
import type { ApiEndpoint } from "@/lib/api-catalog";

const methodStyles: Record<string, string> = {
  GET: "bg-sky-100 text-sky-800 border-sky-200",
  POST: "bg-emerald-100 text-emerald-800 border-emerald-200",
};

export function EndpointDoc({
  endpoint,
  hideHeader = false,
}: {
  endpoint: ApiEndpoint;
  hideHeader?: boolean;
}) {
  return (
    <div className="space-y-5">
      {!hideHeader ? (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className={`font-mono ${methodStyles[endpoint.method] ?? ""}`}
            >
              {endpoint.method}
            </Badge>
            <code className="break-all font-mono text-sm font-medium">
              {endpoint.path}
            </code>
            {endpoint.authRequired ? (
              <Badge variant="secondary">Bearer</Badge>
            ) : null}
          </div>
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
            {endpoint.title}
          </h2>
          <p className="max-w-3xl text-muted-foreground">
            {endpoint.description}
          </p>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="outline"
            className={`font-mono ${methodStyles[endpoint.method] ?? ""}`}
          >
            {endpoint.method}
          </Badge>
          <code className="break-all font-mono text-sm font-medium">
            {endpoint.path}
          </code>
          {endpoint.authRequired ? (
            <Badge variant="secondary">Bearer</Badge>
          ) : null}
        </div>
      )}

      {endpoint.outcomes?.length ? (
        <div className="overflow-hidden rounded-xl border border-border">
          <div className="border-b border-border bg-muted/40 px-3 py-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase sm:px-4">
            outCome → HTTP status
          </div>
          <div className="divide-y divide-border">
            {endpoint.outcomes.map((item) => (
              <div
                key={item.value}
                className="grid gap-1.5 px-3 py-2.5 text-sm sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.4fr)] sm:items-center sm:gap-3 sm:px-4"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <code className="break-all font-mono text-xs">{item.value}</code>
                  <Badge
                    variant="outline"
                    className="font-mono sm:hidden"
                  >
                    {item.http}
                  </Badge>
                </div>
                <Badge
                  variant="outline"
                  className="hidden justify-self-start font-mono sm:inline-flex"
                >
                  {item.http}
                </Badge>
                <span className="text-muted-foreground text-pretty">
                  {item.note}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {endpoint.sampleBody ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <CodeBlock
            title="Example request"
            code={JSON.stringify(endpoint.sampleBody, null, 2)}
          />
          {endpoint.sampleResponse ? (
            <CodeBlock
              title={`Example response · ${endpoint.sampleStatus ?? 200}`}
              code={JSON.stringify(endpoint.sampleResponse, null, 2)}
            />
          ) : null}
        </div>
      ) : null}

      <TryItPanel endpoint={endpoint} />
    </div>
  );
}
