import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ProjectNotFound() {
  return (
    <main className="container space-y-4 py-24 text-center">
      <h1 className="text-xl font-bold">Project unavailable</h1>
      <p>The project could not be found for this session.</p>
      <Button asChild variant="outline">
        <Link href="/projects">Back to Projects</Link>
      </Button>
    </main>
  );
}
