import Link from "next/link";
import { btn } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[1600px] px-5 py-20">
      <p className="label-mono">404 · off the map</p>
      <h1 className="title-display text-[44px] md:text-[56px] mt-2">This stop doesn&apos;t exist</h1>
      <p className="mt-3 text-ink-2 max-w-md">The page may have moved, or the link has a typo.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className={btn.ink}>Back to courses</Link>
        <Link href="/roadmap" className={btn.secondary}>Build a roadmap</Link>
      </div>
    </div>
  );
}
