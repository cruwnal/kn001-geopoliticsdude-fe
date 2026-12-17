import { useInfiniteQuery } from "@tanstack/react-query";
import { geoData } from "@/services";
import { useAppStore } from "@/store";

const PAGE_SIZE = 50;

/** Server state for the feed. Filters come from Zustand and are part of the query key. */
export function useEventsFeed() {
  const categories = useAppStore((s) => s.categories);
  const minSeverity = useAppStore((s) => s.minSeverity);
  const search = useAppStore((s) => s.search);
  const selectedRegionId = useAppStore((s) => s.selectedRegionId);

  const filters = {
    categories,
    minSeverity,
    search,
    regionIds: selectedRegionId ? [selectedRegionId] : undefined,
  };

  return useInfiniteQuery({
    queryKey: ["events", filters],
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) => geoData.getEvents(filters, pageParam, PAGE_SIZE),
    getNextPageParam: (last) => last.nextCursor,
    refetchInterval: 20_000, // polling today; replace with WS push via the adapter later
  });
}
