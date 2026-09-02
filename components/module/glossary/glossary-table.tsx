"use client";

import { useState } from "react";
import { Plus, Trash2, Edit2, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { glossaryService } from "@/services/glossaryService";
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
      await glossaryService.addEntry(projectId, {
        source_term: sourceTerm.trim(),
        target_term: targetTerm.trim(),
        description: description.trim() || undefined,
        enabled: true,
      });
      toast.success("Glossary term added");
      setSourceTerm("");
      setTargetTerm("");
      setDescription("");
      setAdding(false);
      onRefresh();
    } catch (err: any) {
      toast.error("Failed to add glossary term");
    }
  };

  const handleToggle = async (entry: IGlossaryEntry) => {
    try {
      await glossaryService.updateEntry(entry.id, {
        enabled: !entry.enabled,
      });
      onRefresh();
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await glossaryService.deleteEntry(id);
      toast.success("Term deleted");
      onRefresh();
    } catch (err) {
      toast.error("Failed to delete term");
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
      await glossaryService.updateEntry(id, {
        source_term: editSource.trim(),
        target_term: editTarget.trim(),
        description: editDesc.trim() || undefined,
      });
      toast.success("Term updated");
      setEditingId(null);
      onRefresh();
    } catch (err) {
      toast.error("Failed to update term");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground">
          Project Glossary
        </h3>
        <Button
          size="sm"
          onClick={() => setAdding(!adding)}
          className="gap-1.5"
        >
          <Plus className="h-4 w-4" /> Add Term
        </Button>
      </div>

      {adding && (
        <div className="p-4 rounded-xl border border-primary/30 bg-primary/5 space-y-3">
          <h4 className="text-sm font-semibold text-foreground">New Term</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Input
              placeholder="Source Term (e.g. Master)"
              value={sourceTerm}
              onChange={(e) => setSourceTerm(e.target.value)}
            />
            <Input
              placeholder="Target Term (e.g. Tuan)"
              value={targetTerm}
              onChange={(e) => setTargetTerm(e.target.value)}
            />
            <Input
              placeholder="Description / Context (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => setAdding(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleAdd}>
              Save Term
            </Button>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-border overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-secondary/50 text-xs font-semibold text-muted-foreground uppercase border-b border-border">
            <tr>
              <th className="p-3.5 w-12 text-center">Active</th>
              <th className="p-3.5">Source Term</th>
              <th className="p-3.5">Target Term</th>
              <th className="p-3.5">Description</th>
              <th className="p-3.5 w-24 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {entries.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="p-8 text-center text-muted-foreground"
                >
                  No glossary terms added yet. Click "Add Term" above to enforce
                  specific terminology.
                </td>
              </tr>
            ) : (
              entries.map((entry) => (
                <tr
                  key={entry.id}
                  className="hover:bg-secondary/20 transition-colors"
                >
                  <td className="p-3.5 text-center">
                    <Checkbox
                      checked={entry.enabled}
                      onCheckedChange={() => handleToggle(entry)}
                    />
                  </td>

                  {editingId === entry.id ? (
                    <>
                      <td className="p-2">
                        <Input
                          value={editSource}
                          onChange={(e) => setEditSource(e.target.value)}
                          className="h-8"
                        />
                      </td>
                      <td className="p-2">
                        <Input
                          value={editTarget}
                          onChange={(e) => setEditTarget(e.target.value)}
                          className="h-8"
                        />
                      </td>
                      <td className="p-2">
                        <Input
                          value={editDesc}
                          onChange={(e) => setEditDesc(e.target.value)}
                          className="h-8"
                        />
                      </td>
                      <td className="p-2 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7"
                            onClick={() => saveEditing(entry.id)}
                          >
                            <Check className="h-4 w-4 text-emerald-500" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7"
                            onClick={() => setEditingId(null)}
                          >
                            <X className="h-4 w-4 text-muted-foreground" />
                          </Button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="p-3.5 font-medium text-foreground">
                        {entry.source_term}
                      </td>
                      <td className="p-3.5 text-primary font-medium">
                        {entry.target_term}
                      </td>
                      <td className="p-3.5 text-muted-foreground text-xs">
                        {entry.description || "—"}
                      </td>
                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 text-muted-foreground hover:text-foreground"
                            onClick={() => startEditing(entry)}
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 text-muted-foreground hover:text-rose-500"
                            onClick={() => handleDelete(entry.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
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
