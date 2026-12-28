import { Loader2 } from "lucide-react";
import { useProjectImageUrl } from "@/services/mediaService";

export function InlineChapterImage({
  projectId,
  image,
  version,
  onClick,
}: {
  projectId: string;
  image: IProjectImageItem;
  version: number;
  onClick: () => void;
}) {
  const variant = image.has_translated ? "translated" : "original";
  const { url: blobUrl, isError } = useProjectImageUrl(
    projectId,
    image.path,
    variant,
    version,
  );

  return (
    <figure className="my-6 flex flex-col items-center">
      <button
        type="button"
        onClick={onClick}
        className="group relative rounded-lg overflow-hidden border border-current/15 hover:border-amber-500/70 transition-all focus:outline-none focus:ring-2 focus:ring-amber-500"
        title="Click to translate or edit illustration"
      >
        {blobUrl ? (
          <img
            src={blobUrl}
            alt={image.filename}
            className="max-h-[82vh] w-auto object-contain mx-auto"
          />
        ) : (
          <div className="h-64 w-56 flex items-center justify-center bg-black/5">
            {isError ? (
              <span>Illustration unavailable</span>
            ) : (
              <Loader2 className="h-5 w-5 animate-spin opacity-60" />
            )}
          </div>
        )}
        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/75 text-white text-[10px] font-mono sm:opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
          {image.has_translated
            ? "Translated · Click to edit"
            : "Click to translate"}
        </span>
      </button>
    </figure>
  );
}
