import { useState } from "react";
import { toast } from "sonner";
import { useRecompileProject } from "@/services/revisionService";
import {
  useSearchProject,
  useReplaceTerms,
  useListProjectImages,
  useTranslateImage,
} from "@/services/readerService";

export function useReaderPanels(
  projectId: string,
  activeChapterId: string,
  initialDrawer: string | null,
  refetchChunks: () => unknown,
) {
  const { recompileProject, isLoading: isRecompiling } = useRecompileProject();
  const { replaceTerms, isReplacing } = useReplaceTerms(projectId);

  const [drawer, setDrawer] = useState<
    | "toc"
    | "search"
    | "bookmarks"
    | "settings"
    | "replace"
    | "export"
    | "images"
    | null
  >(initialDrawer === "images" ? "images" : null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchScope, setSearchScope] = useState<
    "all" | "source" | "translated"
  >("all");
  const { results: searchResults, isSearching } = useSearchProject(
    projectId,
    searchQuery,
    searchScope,
  );

  // Term replace state
  const [findText, setFindText] = useState("");
  const [replaceText, setReplaceText] = useState("");
  const [replaceScope, setReplaceScope] = useState<"chapter" | "book">(
    "chapter",
  );
  const [caseSensitive, setCaseSensitive] = useState(false);
  const { images: chapterImages } = useListProjectImages(
    projectId,
    activeChapterId || undefined,
  );
  const { translateImage, isTranslating: isTranslatingInlineImage } =
    useTranslateImage(projectId);
  const [promptImage, setPromptImage] = useState<IProjectImageItem | null>(
    null,
  );
  const [drawerImagePath, setDrawerImagePath] = useState<string | null>(null);
  const [imageRenderVersion, setImageRenderVersion] = useState(0);
  const handleReplaceTerms = async () => {
    if (!findText.trim()) {
      toast.error("Enter text to find");
      return;
    }
    try {
      const res = await replaceTerms({
        find_text: findText,
        replace_text: replaceText,
        chapter_id: replaceScope === "chapter" ? activeChapterId : undefined,
        case_sensitive: caseSensitive,
      });
      toast.success(
        `Replaced ${res.total_replacements} occurrence(s) across ${res.updated_chunks} segment(s)`,
      );
      setDrawer(null);
      refetchChunks();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Term replacement failed");
    }
  };

  const handleRecompile = async () => {
    try {
      toast.info("Recompiling EPUB with your latest edits...");
      await recompileProject(projectId);
      toast.success("EPUB recompiled!");
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Recompile failed");
    }
  };
  return {
    drawer,
    setDrawer,
    searchQuery,
    setSearchQuery,
    searchScope,
    setSearchScope,
    searchResults,
    isSearching,
    findText,
    setFindText,
    replaceText,
    setReplaceText,
    replaceScope,
    setReplaceScope,
    caseSensitive,
    setCaseSensitive,
    chapterImages,
    promptImage,
    setPromptImage,
    drawerImagePath,
    setDrawerImagePath,
    imageRenderVersion,
    setImageRenderVersion,
    translateImage,
    isTranslatingInlineImage,
    isReplacing,
    isRecompiling,
    handleReplaceTerms,
    handleRecompile,
  };
}
