"use client";

import { useState, useEffect } from "react";
import { ImageIcon, Loader2, Sparkles, Check, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useListProjectImages,
  useGetImageMeta,
  useTranslateImage,
  useComposeImage,
} from "@/services/readerService";
import { Apis } from "@/services/core";
import { Http } from "@/configs/http/http-method";
import { cn } from "@/lib/utils";

interface ImageTranslatorPanelProps {
  projectId: string;
  initialPath?: string | null;
}

export function ImageTranslatorPanel({
  projectId,
  initialPath,
}: ImageTranslatorPanelProps) {
  const { images, isLoading } = useListProjectImages(projectId);
  const [selectedPath, setSelectedPath] = useState<string | null>(
    initialPath || null,
  );
  const [renderVersion, setRenderVersion] = useState(0);

  useEffect(() => {
    if (initialPath) {
      setSelectedPath(initialPath);
    }
  }, [initialPath]);

  useEffect(() => {
    if (!selectedPath && images.length > 0) {
      setSelectedPath(images[0].path);
    }
  }, [images, selectedPath]);

  const { meta, isLoading: loadingMeta } = useGetImageMeta(
    projectId,
    selectedPath,
  );
  const { translateImage, isTranslating } = useTranslateImage(projectId);
  const { composeImage, isComposing } = useComposeImage(projectId);

  const [blocks, setBlocks] = useState<IImageTextBlock[]>([]);
  const [viewVariant, setViewVariant] = useState<"translated" | "original">(
    "translated",
  );
  const [imgBlobUrl, setImgBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    if (meta?.blocks) {
      setBlocks(meta.blocks);
      setViewVariant(meta.has_translated ? "translated" : "original");
    } else {
      setBlocks([]);
    }
  }, [meta]);

  const handleTranslate = async () => {
    if (!selectedPath) return;
    try {
      const res = await translateImage(selectedPath);
      setBlocks(res.blocks);
      setRenderVersion((v) => v + 1);
      setViewVariant("translated");
      toast.success(
        res.blocks.length > 0
          ? `Detected & translated ${res.blocks.filter((b) => !b.decorative).length} text block(s)`
          : "No readable text detected in this image",
      );
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Image translation failed");
    }
  };

  const handleCompose = async () => {
    if (!selectedPath) return;
    try {
      await composeImage({ path: selectedPath, blocks });
      setRenderVersion((v) => v + 1);
      setViewVariant("translated");
      toast.success("Updated translated illustration");
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Failed to re-render image");
    }
  };

  const activeImage = images.find((i) => i.path === selectedPath);
  const hasTranslated = Boolean(
    meta?.has_translated || activeImage?.has_translated,
  );
  const variant =
    hasTranslated && viewVariant === "translated" ? "translated" : "original";

  useEffect(() => {
    if (!selectedPath) {
      setImgBlobUrl(null);
      return;
    }
    let cancelled = false;
    let createdUrl: string | null = null;
    const relUrl = `/api/projects/${projectId}/images/file?path=${encodeURIComponent(selectedPath)}&variant=${variant}&v=${renderVersion}`;

    Http.getBlob(relUrl)
      .then((blob) => {
        if (cancelled || !blob) return;
        createdUrl = URL.createObjectURL(blob);
        setImgBlobUrl(createdUrl);
      })
      .catch(() => {
        if (!cancelled) setImgBlobUrl(null);
      });

    return () => {
      cancelled = true;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [projectId, selectedPath, variant, renderVersion]);

  if (isLoading) {
    return (
      <div className="py-12 flex justify-center">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (images.length === 0) {
    return (
      <div className="py-12 text-center text-xs text-muted-foreground space-y-2">
        <ImageIcon className="h-8 w-8 mx-auto opacity-50" />
        <p>No illustration images found inside this book.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 text-xs">
      {/* Image Selector Strip */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {images.map((img) => (
          <button
            key={img.path}
            type="button"
            onClick={() => setSelectedPath(img.path)}
            className={cn(
              "px-2.5 py-1.5 rounded border text-left shrink-0 transition-colors",
              img.path === selectedPath
                ? "bg-foreground text-background border-foreground font-bold"
                : "border-border hover:bg-muted",
            )}
          >
            <div className="truncate max-w-[140px]">{img.filename}</div>
            {img.has_translated && (
              <div className="text-[10px] text-amber-500 font-mono">
                Translated
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Preview + Controls */}
      {selectedPath && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex border rounded overflow-hidden">
              <button
                type="button"
                onClick={() => setViewVariant("original")}
                className={cn(
                  "px-2.5 py-1 font-mono",
                  viewVariant === "original"
                    ? "bg-foreground text-background font-bold"
                    : "hover:bg-muted",
                )}
              >
                Original
              </button>
              <button
                type="button"
                disabled={!hasTranslated}
                onClick={() => setViewVariant("translated")}
                className={cn(
                  "px-2.5 py-1 font-mono disabled:opacity-40",
                  viewVariant === "translated"
                    ? "bg-foreground text-background font-bold"
                    : "hover:bg-muted",
                )}
              >
                Translated
              </button>
            </div>

            <Button
              size="sm"
              disabled={isTranslating}
              onClick={handleTranslate}
            >
              {isTranslating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 mr-1.5" />
              )}
              {hasTranslated ? "Re-detect & Translate" : "Translate Image Text"}
            </Button>
          </div>

          <div className="border border-border rounded overflow-hidden bg-black/5 flex items-center justify-center min-h-[200px]">
            {loadingMeta || !imgBlobUrl ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <img
                src={imgBlobUrl}
                alt={activeImage?.filename || "Illustration"}
                className="max-h-[360px] w-auto object-contain"
              />
            )}
          </div>

          {/* Detected & Editable Text Blocks */}
          {blocks.length > 0 && (
            <div className="space-y-2.5 pt-2 border-t border-border">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold uppercase">
                  Detected Text Blocks ({blocks.length})
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={isComposing}
                  onClick={handleCompose}
                >
                  {isComposing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5 mr-1" />
                  )}
                  Re-render Image
                </Button>
              </div>

              <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                {blocks.map((blk, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded border border-border space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground font-mono">
                      <span>Block #{idx + 1}</span>
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={blk.decorative}
                          onChange={(e) => {
                            const next = [...blocks];
                            next[idx] = {
                              ...blk,
                              decorative: e.target.checked,
                            };
                            setBlocks(next);
                          }}
                        />
                        Keep untouched (decorative)
                      </label>
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Src: {blk.src}
                    </div>
                    {!blk.decorative && (
                      <Input
                        value={blk.dst}
                        onChange={(e) => {
                          const next = [...blocks];
                          next[idx] = { ...blk, dst: e.target.value };
                          setBlocks(next);
                        }}
                        placeholder="Translated text..."
                        className="h-8 text-xs"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
