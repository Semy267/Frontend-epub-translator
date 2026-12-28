"use client";

import { useState } from "react";
import {
  useGetChapterChunks,
  useReviseChunk,
  useGetChunkRevisions,
  useRecompileProject,
} from "@/services/revisionService";
import { useRetranslateChunk } from "@/services/readerService";
import { useDownloadProjectEpub } from "@/services/downloadService";
import { toast } from "sonner";
export function useChunkEditor(projectId: string, chapterId: string) {
  const { downloadProjectEpub } = useDownloadProjectEpub();
  const { chunks, isLoading, refetch } = useGetChapterChunks(
    projectId,
    chapterId,
  );
  const { reviseChunk, isLoading: isRevising } = useReviseChunk(
    projectId,
    chapterId,
  );
  const { retranslateChunk, isRetranslating } = useRetranslateChunk(
    projectId,
    chapterId,
  );
  const { recompileProject, isLoading: isRecompiling } = useRecompileProject();

  const [editingChunkId, setEditingChunkId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [editComment, setEditComment] = useState("");
  const [retranslateChunkId, setRetranslateChunkId] = useState<string | null>(
    null,
  );
  const [retranslateNote, setRetranslateNote] = useState("");

  const [historyChunkId, setHistoryChunkId] = useState<string | null>(null);
  const { revisions, isLoading: loadingRevisions } = useGetChunkRevisions(
    projectId,
    chapterId,
    historyChunkId,
  );

  const startEdit = (chunk: IChunkDetail) => {
    setEditingChunkId(chunk.id);
    setEditText(chunk.active_text || chunk.translated_text || "");
    setEditComment("");
  };

  const cancelEdit = () => {
    setEditingChunkId(null);
    setEditText("");
    setEditComment("");
  };

  const handleSaveRevision = async (chunkId: string) => {
    if (!editText.trim()) {
      toast.error("Translated text cannot be empty");
      return;
    }

    try {
      await reviseChunk({
        chunkId,
        revisedText: editText.trim(),
        comment: editComment.trim() || undefined,
      });
      toast.success("Revision saved successfully!");
      setEditingChunkId(null);
      refetch();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Failed to save revision");
    }
  };

  const handleRecompile = async () => {
    try {
      toast.info("Recompiling EPUB with active human revisions...");
      await recompileProject(projectId);
      toast.success("EPUB successfully recompiled! Ready for download.");
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Failed to recompile EPUB");
    }
  };

  const handleDownload = async () => {
    try {
      await downloadProjectEpub(projectId);
    } catch {
      toast.error("Failed to download translated EPUB");
    }
  };

  return {
    chunks,
    isLoading,
    refetch,
    retranslateChunk,
    isRetranslating,
    isRecompiling,
    editingChunkId,
    editText,
    setEditText,
    editComment,
    setEditComment,
    retranslateChunkId,
    setRetranslateChunkId,
    retranslateNote,
    setRetranslateNote,
    historyChunkId,
    setHistoryChunkId,
    revisions,
    loadingRevisions,
    startEdit,
    cancelEdit,
    handleSaveRevision,
    handleRecompile,
    handleDownload,
    isRevising,
  };
}
