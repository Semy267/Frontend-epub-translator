import { useState } from "react";
import { toast } from "sonner";
import {
  useReviseChunk,
  useGetChunkRevisions,
} from "@/services/revisionService";
import { useRetranslateChunk } from "@/services/readerService";

export function useReaderEdits(
  projectId: string,
  activeChapterId: string,
  refetchChunks: () => unknown,
) {
  const [selectedChunkId, setSelectedChunkId] = useState<string | null>(null);
  const [editingChunkId, setEditingChunkId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [editComment, setEditComment] = useState("");
  const [retranslateNote, setRetranslateNote] = useState("");
  const [retranslateChunkId, setRetranslateChunkId] = useState<string | null>(
    null,
  );
  const [historyChunkId, setHistoryChunkId] = useState<string | null>(null);
  const { reviseChunk, isLoading: isRevising } = useReviseChunk(
    projectId,
    activeChapterId,
  );
  const { retranslateChunk, isRetranslating } = useRetranslateChunk(
    projectId,
    activeChapterId,
  );
  const { revisions, isLoading: loadingRevisions } = useGetChunkRevisions(
    projectId,
    activeChapterId,
    historyChunkId,
  );
  const handleSaveInlineEdit = async (chunkId: string) => {
    if (!editText.trim()) {
      toast.error("Translated text cannot be empty");
      return;
    }
    try {
      await reviseChunk({
        chunkId,
        revisedText: editText.trim(),
        comment: editComment.trim() || "Edited in Novel Reader",
      });
      toast.success("Revision saved");
      setEditingChunkId(null);
      setEditComment("");
      refetchChunks();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Failed to save revision");
    }
  };

  const handleRetranslate = async (chunkId: string) => {
    try {
      const res = await retranslateChunk({
        chunkId,
        note: retranslateNote.trim() || undefined,
      });
      toast.success(`Retranslated (Rev #${res.revision_number})`);
      setRetranslateChunkId(null);
      setRetranslateNote("");
      refetchChunks();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "AI retranslation failed");
    }
  };
  return {
    selectedChunkId,
    setSelectedChunkId,
    editingChunkId,
    setEditingChunkId,
    editText,
    setEditText,
    editComment,
    setEditComment,
    retranslateNote,
    setRetranslateNote,
    retranslateChunkId,
    setRetranslateChunkId,
    historyChunkId,
    setHistoryChunkId,
    isRevising,
    isRetranslating,
    revisions,
    loadingRevisions,
    handleSaveInlineEdit,
    handleRetranslate,
  };
}
