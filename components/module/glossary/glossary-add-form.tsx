"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface GlossaryTableProps {
  projectId: string;
  entries: IGlossaryEntry[];
  onRefresh: () => void;
}

export function GlossaryAddForm({
  sourceTerm,
  setSourceTerm,
  targetTerm,
  setTargetTerm,
  description,
  setDescription,
  handleAdd,
  onCancel,
}: {
  sourceTerm: string;
  setSourceTerm: (value: string) => void;
  targetTerm: string;
  setTargetTerm: (value: string) => void;
  description: string;
  setDescription: (value: string) => void;
  handleAdd: () => void;
  onCancel: () => void;
}) {
  return (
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
          onClick={onCancel}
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
  );
}
