export function HighlightedText({
  text,
  glossary,
  enabled,
}: {
  text: string;
  glossary: IGlossaryEntry[];
  enabled: boolean;
}) {
  if (!enabled || !glossary.length || !text) {
    return <>{text}</>;
  }

  const activeTerms = glossary.filter(
    (g) => g.enabled && g.target_term && g.target_term.trim().length >= 2,
  );
  if (!activeTerms.length) return <>{text}</>;

  const escaped = activeTerms
    .map((g) => g.target_term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .slice(0, 60);
  const regex = new RegExp(`(${escaped.join("|")})`, "gi");
  const parts = text.split(regex);

  const lookup = new Map<string, IGlossaryEntry>();
  for (const g of activeTerms) {
    lookup.set(g.target_term.toLowerCase(), g);
  }

  return (
    <>
      {parts.map((part, idx) => {
        const match = lookup.get(part.toLowerCase());
        if (!match) return <span key={idx}>{part}</span>;
        return (
          <mark
            key={idx}
            title={`${match.source_term} → ${match.target_term}${match.description ? ` (${match.description})` : ""}`}
            className="bg-amber-300/35 dark:bg-amber-500/25 text-inherit rounded-sm px-0.5 border-b border-amber-500/60 cursor-help"
          >
            {part}
          </mark>
        );
      })}
    </>
  );
}
