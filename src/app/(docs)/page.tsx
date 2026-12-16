import Link from "next/link";
import { ArrowRight, KeyRound, ShieldCheck, Webhook } from "lucide-react";
import { PageHeader } from "@/components/api-docs/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const quickLinks = [
  {
    href: "/authentication",
    title: "Authentication",
    body: "Bearer token setup for every private API.",
  },
  {
    href: "/status-codes",
    title: "Status codes",
    body: "Map outCome values to 200 / 400 / 401 / 404 / 500.",
  },
  {
    href: "/callbacks",
    title: "Callbacks",
    body: "Save webhook URLs and manually trigger events.",
  },
  {
    href: "/payin/create",
    title: "Create payin",
    body: "Run live payin requests with Try it.",
  },
];

export default function OverviewPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Interactive API reference"
        title="LedgerLab API"
        description="Mock payin & payout gateway for integration testing. Use the sidebar to open each page, set your Bearer token, and run live requests."
      />

      <div className="mb-8 grid gap-3 sm:grid-cols-3">
        <Card size="sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <ShieldCheck className="size-4 text-primary" />
              Private by default
            </CardTitle>
            <CardDescription>
              Every <code className="font-mono text-xs">/api/*</code> route
              requires Bearer auth.
            </CardDescription>
          </CardHeader>
        </Card>
        <Card size="sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <KeyRound className="size-4 text-primary" />
              outCome driven
            </CardTitle>
            <CardDescription>
              Force 200 / 400 / 404 / 500 from your calling application.
            </CardDescription>
          </CardHeader>
        </Card>
        <Card size="sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <Webhook className="size-4 text-primary" />
              MongoDB backed
            </CardTitle>
            <CardDescription>
              Transactions persist so you can re-fetch status after restart.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <h2 className="text-lg font-semibold tracking-tight">Jump in</h2>
        <Badge variant="outline">Page-based docs</Badge>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {quickLinks.map((link) => (
          <Card key={link.href} className="transition hover:border-primary/30">
            <CardHeader>
              <CardTitle className="text-base">{link.title}</CardTitle>
              <CardDescription>{link.body}</CardDescription>
              <div className="pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  render={<Link href={link.href} />}
                >
                  Open page
                  <ArrowRight data-icon="inline-end" />
                </Button>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
}
