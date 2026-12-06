import { Suspense } from "react";
import RoadmapView from "@/components/roadmap/RoadmapView";

function Fallback() {
  return (
    <div className="mx-auto max-w-[1200px] px-5 py-14 animate-pulse" aria-busy="true">
      <div className="h-3 w-40 rounded bg-sunken" />
      <div className="mt-4 h-12 w-2/3 rounded bg-sunken" />
    </div>
  );
}

export default function RoadmapPage() {
  return (
    <Suspense fallback={<Fallback />}>
      <RoadmapView />
    </Suspense>
  );
}
