"use client";

import { useState } from "react";
import { Plus, Trash2, Edit2, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  useAddGlossaryEntry,
  useUpdateGlossaryEntry,
  useDeleteGlossaryEntry,
} from "@/services/glossaryService";
import { toast } from "sonner";

interface GlossaryTableProps {
  projectId: string;
  entries: IGlossaryEntry[];
  onRefresh: () => void;
}

export function GlossaryTable({
  projectId,
  entries,
  onRefresh,
}: GlossaryTableProps) {
  const { addGlossaryEntry } = useAddGlossaryEntry();
  const { updateGlossaryEntry } = useUpdateGlossaryEntry();
  const { deleteGlossaryEntry } = useDeleteGlossaryEntry();

  const [adding, setAdding] = useState(false);
  const [sourceTerm, setSourceTerm] = useState("");
  const [targetTerm, setTargetTerm] = useState("");
  const [description, setDescription] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editSource, setEditSource] = useState("");
  const [editTarget, setEditTarget] = useState("");
  const [editDesc, setEditDesc] = useState("");

  const handleAdd = async () => {
    if (!sourceTerm.trim() || !targetTerm.trim()) {
      toast.error("Source and target terms are required");
      return;
    }

    try {
      await addGlossaryEntry({
        projectId,
        data: {
          source_term: sourceTerm.trim(),
          target_term: targetTerm.trim(),
          description: description.trim() || undefined,
          enabled: true,
        },
      });
      setSourceTerm("");
      setTargetTerm("");
      setDescription("");
      setAdding(false);
      onRefresh();
    } catch {
      // Error handled globally
    }
  };

  const handleToggle = async (entry: IGlossaryEntry) => {
    try {
      await updateGlossaryEntry({
        entryId: entry.id,
        projectId,
        data: { enabled: !entry.enabled },
      });
      onRefresh();
    } catch {
      // Error handled globally
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteGlossaryEntry({ entryId: id, projectId });
      onRefresh();
    } catch {
      // Error handled globally
    }
  };

  const startEditing = (entry: IGlossaryEntry) => {
    setEditingId(entry.id);
    setEditSource(entry.source_term);
    setEditTarget(entry.target_term);
    setEditDesc(entry.description || "");
  };

  const saveEditing = async (id: string) => {
    try {
      await updateGlossaryEntry({
        entryId: id,
        projectId,
        data: {
          source_term: editSource.trim(),
          target_term: editTarget.trim(),
          description: editDesc.trim() || undefined,
        },
      });
      setEditingId(null);
      onRefresh();
    } catch {
      // Error handled globally
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-extrabold text-lg uppercase tracking-tight text-foreground font-[family-name:var(--font-space-grotesk)]">
          Glossary Terms [{entries.length}]
        </h3>
        <Button
          size="sm"
          variant="lime"
          onClick={() => setAdding(!adding)}
          className="gap-1.5 text-xs font-mono font-bold uppercase border-2 border-border shadow-hard"
        >
          <Plus className="h-4 w-4" /> Add Term
        </Button>
      </div>

      {adding && (
        <div className="p-4 border-2 border-border bg-accent-yellow/20 space-y-3 shadow-hard">
          <h4 className="font-mono text-xs font-bold uppercase text-foreground">
            New Term Entry
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Input
              placeholder="Source Term (e.g. Master)"
              value={sourceTerm}
              onChange={(e) => setSourceTerm(e.target.value)}
              className="h-10 text-xs font-mono border-2 border-border rounded-none shadow-hard"
            />
            <Input
              placeholder="Target Term (e.g. Tuan)"
              value={targetTerm}
              onChange={(e) => setTargetTerm(e.target.value)}
              className="h-10 text-xs font-mono border-2 border-border rounded-none shadow-hard"
            />
            <Input
              placeholder="Description / Context (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="h-10 text-xs font-mono border-2 border-border rounded-none shadow-hard"
            />
          </div>
          <div className="flex justify-end gap-2 font-mono">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setAdding(false)}
              className="text-xs font-bold uppercase border-2 border-border"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              variant="default"
              onClick={handleAdd}
              className="text-xs font-bold uppercase border-2 border-border shadow-hard"
            >
              Save Term
            </Button>
          </div>
        </div>
      )}

      {/* Brutalist table */}
      <div className="border-2 border-border shadow-hard overflow-x-auto">
        <table className="w-full text-xs font-mono text-left border-collapse">
          <thead>
            <tr className="bg-foreground text-background font-mono text-xs font-bold uppercase tracking-wider divide-x divide-background/20">
              <th className="p-3 w-12 text-center">ACT</th>
              <th className="p-3">TERM (SOURCE)</th>
              <th className="p-3">TERM (TARGET)</th>
              <th className="p-3">NOTE</th>
              <th className="p-3 w-28 text-right">ACTION</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {entries.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="p-8 text-center text-muted-foreground uppercase font-mono"
                >
                  No glossary terms added yet. Click "+ Add Term" above to
                  enforce specific terminology.
                </td>
              </tr>
            ) : (
              entries.map((entry, idx) => (
                <tr
                  key={entry.id}
                  className={`transition-colors divide-x divide-border ${
                    idx % 2 === 1 ? "bg-secondary/30" : "bg-card"
                  } hover:bg-secondary/60`}
                >
                  <td className="p-3 text-center">
                    <input
                      type="checkbox"
                      checked={entry.enabled}
                      onChange={() => handleToggle(entry)}
                      className="h-4 w-4 rounded-none border-2 border-border accent-primary cursor-pointer"
                    />
                  </td>

                  {editingId === entry.id ? (
                    <>
                      <td className="p-2">
                        <Input
                          value={editSource}
                          onChange={(e) => setEditSource(e.target.value)}
                          className="h-8 text-xs font-mono border-2 border-border rounded-none shadow-hard"
                        />
                      </td>
                      <td className="p-2">
                        <Input
                          value={editTarget}
                          onChange={(e) => setEditTarget(e.target.value)}
                          className="h-8 text-xs font-mono border-2 border-border rounded-none shadow-hard"
                        />
                      </td>
                      <td className="p-2">
                        <Input
                          value={editDesc}
                          onChange={(e) => setEditDesc(e.target.value)}
                          className="h-8 text-xs font-mono border-2 border-border rounded-none shadow-hard"
                        />
                      </td>
                      <td className="p-2 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="icon"
                            variant="lime"
                            className="h-7 w-7 border-2 border-border shadow-hard"
                            onClick={() => saveEditing(entry.id)}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="outline"
                            className="h-7 w-7 border-2 border-border shadow-hard"
                            onClick={() => setEditingId(null)}
                          >
                            <X className="h-4 w-4 text-muted-foreground" />
                          </Button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="p-3 font-bold text-foreground">
                        {entry.source_term}
                      </td>
                      <td className="p-3 text-primary font-bold">
                        {entry.target_term}
                      </td>
                      <td className="p-3 text-muted-foreground">
                        {entry.description || "—"}
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            size="icon"
                            variant="outline"
                            className="h-7 w-7 border-2 border-border shadow-hard"
                            onClick={() => startEditing(entry)}
                            title="Edit term"
                          >
                            <Edit2 className="h-3 w-3" />
                          </Button>
                          <Button
                            size="icon"
                            variant="destructive"
                            className="h-7 w-7 border-2 border-border shadow-hard"
                            onClick={() => handleDelete(entry.id)}
                            title="Delete term"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
