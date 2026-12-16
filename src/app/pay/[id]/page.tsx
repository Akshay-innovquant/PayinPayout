import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { ArrowLeft, ShieldCheck, Webhook } from "lucide-react";
import { connectDb } from "@/lib/db";
import { findPayinById } from "@/lib/callback";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PaymentActions } from "./payment-actions";

export const instant = false;

type Props = {
  params: Promise<{ id: string }>;
};

function statusBadge(status: string) {
  switch (status) {
    case "pending":
      return (
        <Badge className="animate-soft-pulse border-sky-200 bg-sky-100 text-sky-800 capitalize">
          {status}
        </Badge>
      );
    case "success":
      return (
        <Badge className="border-emerald-200 bg-emerald-100 text-emerald-800 capitalize">
          {status}
        </Badge>
      );
    case "failed":
      return (
        <Badge variant="destructive" className="capitalize">
          {status}
        </Badge>
      );
    case "expired":
      return (
        <Badge className="border-amber-200 bg-amber-100 text-amber-900 capitalize">
          {status}
        </Badge>
      );
    default:
      return <Badge className="capitalize">{status}</Badge>;
  }
}

export default async function PaymentPage({ params }: Props) {
  await connection();
  const { id } = await params;
  await connectDb();

  const tx = await findPayinById(id);
  if (!tx) notFound();

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-3 py-6 sm:px-4 sm:py-10">
      <Card className="animate-fade-up shadow-md ring-foreground/5">
        <CardHeader className="border-b">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="mb-1 flex items-center gap-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                <ShieldCheck className="size-3.5 text-primary" />
                LedgerLab checkout
              </p>
              <CardTitle className="text-xl tracking-tight sm:text-2xl">
                Complete payment
              </CardTitle>
              <CardDescription className="mt-1 text-pretty">
                Buttons fire{" "}
                <code className="font-mono text-xs">payin.success</code> /{" "}
                <code className="font-mono text-xs">payin.failed</code> /{" "}
                <code className="font-mono text-xs">payin.expire</code>
              </CardDescription>
            </div>
            <div className="shrink-0">{statusBadge(tx.status)}</div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 pt-2">
          <div className="rounded-2xl bg-gradient-to-br from-primary/10 via-accent/40 to-transparent p-4 text-center sm:p-5">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Amount due
            </p>
            <p className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">
              <span className="mr-1 text-base font-medium text-muted-foreground sm:text-lg">
                INR
              </span>
              {tx.amount.toLocaleString("en-IN")}
            </p>
          </div>

          <dl className="space-y-3 text-sm">
            <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
              <dt className="text-muted-foreground">Order ID</dt>
              <dd className="break-all font-mono text-foreground sm:text-right">
                {tx.orderId}
              </dd>
            </div>
            <Separator />
            <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
              <dt className="text-muted-foreground">UTR</dt>
              <dd className="break-all font-mono text-foreground sm:text-right">
                {tx.utr || "—"}
              </dd>
            </div>
            <Separator />
            <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
              <dt className="text-muted-foreground">Method</dt>
              <dd className="text-foreground sm:text-right">
                {tx.paymentMethod}
              </dd>
            </div>
            <Separator />
            <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
              <dt className="text-muted-foreground">Customer</dt>
              <dd className="break-words text-foreground sm:text-right">
                {tx.customerName}
              </dd>
            </div>
          </dl>

          <div className="space-y-3">
            <p className="text-sm text-muted-foreground text-pretty">
              Success → <code className="font-mono text-xs">payin.success</code>
              {" · "}
              Failed → <code className="font-mono text-xs">payin.failed</code>
              {" · "}
              Expire → <code className="font-mono text-xs">payin.expire</code>
              {" "}
              to your saved payin + generic callback URLs.
            </p>
            <PaymentActions transactionId={tx._id.toString()} />
          </div>

          {tx.callbackSent || tx.callbackResponse ? (
            <Alert>
              <Webhook />
              <AlertTitle>Last callback</AlertTitle>
              <AlertDescription>
                {tx.callbackSent ? "Delivered" : "Not delivered"}
                {tx.callbackResponse?.error
                  ? ` · ${tx.callbackResponse.error}`
                  : null}
              </AlertDescription>
            </Alert>
          ) : null}
        </CardContent>

        <CardFooter className="justify-center">
          <Button variant="ghost" size="sm" render={<Link href="/callbacks" />}>
            <ArrowLeft data-icon="inline-start" />
            Callback settings
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
