import type { Metadata } from "next";
import { IntelligenceDashboard } from "@/features/dashboard/intelligence-dashboard";

export const metadata: Metadata = { title: "Intelligence Dashboard" };

export default function Page() {
  return <IntelligenceDashboard />;
}
