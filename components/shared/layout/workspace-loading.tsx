import { Loader2 } from "lucide-react";

export default function WorkspaceLoading() {
  return (
    <div
      role="status"
      className="container flex items-center gap-3 pt-24 font-mono text-sm"
    >
      <Loader2
        aria-hidden="true"
        className="size-5 animate-spin text-primary"
      />
      Loading workspace…
    </div>
  );
}
