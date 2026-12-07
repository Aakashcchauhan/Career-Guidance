import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCategory, INTERVIEW_CATEGORIES } from "@/lib/interview";
import QuestionsView from "@/components/interview/QuestionsView";

export function generateStaticParams() {
  return INTERVIEW_CATEGORIES.map((c) => ({ category: c.slug }));
}

async function CategoryPage({ params }) {
  const { category: slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();
  return <QuestionsView category={category} />;
}

export default function Page({ params }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-[1600px] px-5 py-16" aria-busy="true" />}>
      <CategoryPage params={params} />
    </Suspense>
  );
}
