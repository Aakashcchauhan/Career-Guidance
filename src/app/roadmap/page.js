import RoadmapIndex from "@/components/roadmap/RoadmapIndex";
import { PageHeader } from "@/components/ui/primitives";

export const metadata = { title: "Roadmaps" };

export default function RoadmapsPage() {
  return (
    <>
      <PageHeader eyebrow="Roadmaps" title="Build a route for any skill">
        Type what you want to learn. You&apos;ll get stations in order — each with topics, notes and videos — and
        it&apos;s saved on this device so you can come back to it.
      </PageHeader>
      <RoadmapIndex />
    </>
  );
}
