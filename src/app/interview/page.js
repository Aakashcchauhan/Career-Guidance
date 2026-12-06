import InterviewIndex from "@/components/interview/InterviewIndex";
import { PageHeader } from "@/components/ui/primitives";

export const metadata = { title: "Interview prep" };

export default function InterviewPage() {
  return (
    <>
      <PageHeader eyebrow="Interview prep" title="Rehearse before the real thing">
        Pick a category, generate realistic questions, try them yourself first, then compare with a model answer.
      </PageHeader>
      <InterviewIndex />
    </>
  );
}
