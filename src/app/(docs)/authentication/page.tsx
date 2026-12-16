import { PageHeader } from "@/components/api-docs/page-header";
import { CodeBlock } from "@/components/code-block";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const authSnippet = `Authorization: Bearer <API_BEARER_TOKEN>
Content-Type: application/json`;

const curlSnippet = `curl -X POST http://127.0.0.1:3000/api/payin \\
  -H "Authorization: Bearer <API_BEARER_TOKEN>" \\
  -H "Content-Type: application/json" \\
  -d '{
    "orderId": "ORDTEST7092122118991",
    "amount": 400,
    "customerName": "Test User 91",
    "customerPhone": "9676543239",
    "customerEmail": "test2@gmail.com",
    "outCome": "success"
  }'`;

export default function AuthenticationPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Security"
        title="Authentication"
        description="Pass the token from API_BEARER_TOKEN in .env.local. Paste it in the auth bar above to use Try it on endpoint pages."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <CodeBlock title="Required headers" code={authSnippet} />
        <CodeBlock title="curl" code={curlSnippet} />
      </div>

      <Card className="mt-6">
        <CardContent className="pt-4 text-sm text-muted-foreground">
          Missing or invalid token returns{" "}
          <Badge variant="destructive" className="mx-1">
            401
          </Badge>
          . Use the “Send without token” checkbox on any Try it panel to verify
          unauthorized handling.
        </CardContent>
      </Card>
    </div>
  );
}
