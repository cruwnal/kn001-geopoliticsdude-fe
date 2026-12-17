import { Badge } from "@/components/ui/badge";
import { SEVERITY_META } from "@/lib/severity";
import { cn } from "@/lib/utils";
import type { Severity } from "@/types/geopolitics";

export function SeverityBadge({ severity, className }: { severity: Severity; className?: string }) {
  const meta = SEVERITY_META[severity];
  return <Badge className={cn(meta.badge, className)}>{meta.label}</Badge>;
}
