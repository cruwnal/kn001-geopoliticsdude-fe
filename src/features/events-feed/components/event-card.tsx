import { MapPin } from "lucide-react";
import { memo } from "react";
import { formatCoords, formatUtc } from "@/lib/severity";
import { cn } from "@/lib/utils";
import type { GeoEvent } from "@/types/geopolitics";
import { SeverityBadge } from "./severity-badge";

interface Props {
  event: GeoEvent;
  selected: boolean;
  onSelect: (id: GeoEvent["id"]) => void;
}

export const EventCard = memo(function EventCard({ event, selected, onSelect }: Props) {
  return (
    <button
      type="button"
      onClick={() => onSelect(event.id)}
      aria-pressed={selected}
      className={cn(
        "panel block w-full p-3 text-left transition-colors hover:bg-surface-2",
        selected && "border-steel bg-surface-2",
      )}
    >
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <SeverityBadge severity={event.severity} />
        <span className="tabular text-[11px] text-ink-muted">{formatUtc(event.occurredAt)}</span>
      </div>
      <h3 className="font-serif text-[15px] leading-snug font-semibold text-ink">{event.title}</h3>
      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-muted">{event.summary}</p>
      <div className="tabular mt-2 flex items-center gap-1.5 text-[11px] text-ink-muted">
        <MapPin className="h-3 w-3" aria-hidden />
        <span className="truncate">
          {event.location.placeName} · {formatCoords(event.location.coordinates)}
        </span>
      </div>
    </button>
  );
});
