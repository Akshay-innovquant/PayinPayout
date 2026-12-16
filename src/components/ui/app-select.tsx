"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type AppSelectOption = {
  value: string;
  label: string;
  description?: string;
};

type Props = {
  value: string;
  onValueChange: (value: string) => void;
  options: AppSelectOption[];
  placeholder?: string;
  className?: string;
  id?: string;
};

export function AppSelect({
  value,
  onValueChange,
  options,
  placeholder = "Select…",
  className,
  id,
}: Props) {
  return (
    <Select
      value={value}
      onValueChange={(next) => {
        if (next != null) onValueChange(String(next));
      }}
    >
      <SelectTrigger
        id={id}
        className={cn(
          "h-10 w-full min-w-0 justify-between gap-3 rounded-xl border-border/80 bg-background px-3 py-2 shadow-sm hover:bg-muted/40",
          className,
        )}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent
        align="start"
        alignItemWithTrigger
        className="max-h-[min(24rem,70vh)] w-[var(--anchor-width)] max-w-[calc(100vw-1.5rem)] min-w-[min(100%,var(--anchor-width))] rounded-xl border border-border/80 p-1 shadow-lg"
      >
        {options.map((option) => (
          <SelectItem
            key={option.value}
            value={option.value}
            label={option.label}
            className="rounded-lg px-2.5 py-2"
          >
            <span className="flex min-w-0 flex-col items-start gap-0.5 text-left">
              <span className="font-medium">{option.label}</span>
              {option.description ? (
                <span className="text-[11px] whitespace-normal text-muted-foreground">
                  {option.description}
                </span>
              ) : null}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
