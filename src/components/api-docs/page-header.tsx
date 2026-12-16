import { Badge } from "@/components/ui/badge";

type Props = {
  eyebrow?: string;
  title: string;
  description: string;
};

export function PageHeader({ eyebrow, title, description }: Props) {
  return (
    <div className="mb-6 space-y-2.5 border-b border-border/60 pb-5 sm:mb-8 sm:space-y-3 sm:pb-6">
      {eyebrow ? (
        <Badge variant="secondary" className="rounded-full">
          {eyebrow}
        </Badge>
      ) : null}
      <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl md:text-4xl">
        {title}
      </h1>
      <p className="max-w-4xl text-sm text-muted-foreground text-pretty sm:text-base">
        {description}
      </p>
    </div>
  );
}
