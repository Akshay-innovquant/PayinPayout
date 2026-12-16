import { PageHeader } from "@/components/api-docs/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { STATUS_GUIDE } from "@/lib/api-catalog";

export default function StatusCodesPage() {
  return (
    <div>
      <PageHeader
        eyebrow="HTTP"
        title="Status codes"
        description="Use these cases when asserting behavior in your other application."
      />

      <div className="space-y-3 md:hidden">
        {STATUS_GUIDE.map((row) => (
          <Card key={row.code} size="sm">
            <CardContent className="space-y-2 pt-4">
              <div className="flex items-center justify-between gap-3">
                <Badge
                  className={
                    row.code === 200
                      ? "bg-[var(--success)] text-[var(--success-foreground)]"
                      : undefined
                  }
                  variant={row.code === 200 ? "default" : "secondary"}
                >
                  {row.code}
                </Badge>
                <p className="text-sm font-medium">{row.label}</p>
              </div>
              <p className="text-sm text-muted-foreground text-pretty">
                {row.when}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="hidden md:block">
        <CardContent className="pt-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-24">Code</TableHead>
                <TableHead>Meaning</TableHead>
                <TableHead>When</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {STATUS_GUIDE.map((row) => (
                <TableRow key={row.code}>
                  <TableCell>
                    <Badge
                      className={
                        row.code === 200
                          ? "bg-[var(--success)] text-[var(--success-foreground)]"
                          : undefined
                      }
                      variant={row.code === 200 ? "default" : "secondary"}
                    >
                      {row.code}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">{row.label}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {row.when}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
