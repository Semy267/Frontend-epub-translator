import { Button } from "@/components/ui/button";
import type { ReaderState } from "./use-reader-controller";

export function ReaderSettingsPanel({
  reader,
}: {
  reader: Pick<ReaderState, "prefs" | "updatePrefs" | "drawer">;
}) {
  const { prefs, updatePrefs, drawer } = reader;
  return (
    <>
      {drawer === "settings" && (
        <div className="space-y-5 text-xs">
          <div className="space-y-2">
            <label className="font-mono font-bold uppercase block">
              Reading Mode
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["translated", "Translated"],
                  ["bilingual", "Side-by-Side"],
                  ["interleaved", "Interleaved"],
                  ["original", "Original"],
                ] as const
              ).map(([m, label]) => (
                <Button
                  key={m}
                  size="sm"
                  variant={prefs.mode === m ? "default" : "outline"}
                  onClick={() => updatePrefs({ mode: m })}
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="font-mono font-bold uppercase block">Theme</label>
            <div className="grid grid-cols-4 gap-2">
              {(["light", "sepia", "dark", "night"] as const).map((t) => (
                <Button
                  key={t}
                  size="sm"
                  variant={prefs.theme === t ? "default" : "outline"}
                  onClick={() => updatePrefs({ theme: t })}
                  className="capitalize"
                >
                  {t}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="font-mono font-bold uppercase block">
              Font Family
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["serif", "sans", "mono"] as const).map((f) => (
                <Button
                  key={f}
                  size="sm"
                  variant={prefs.fontFamily === f ? "default" : "outline"}
                  onClick={() => updatePrefs({ fontFamily: f })}
                  className="capitalize"
                >
                  {f}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="font-mono font-bold uppercase flex justify-between">
              <span>Font Size</span>
              <span>{prefs.fontSize}px</span>
            </label>
            <input
              type="range"
              min={14}
              max={28}
              value={prefs.fontSize}
              onChange={(e) =>
                updatePrefs({ fontSize: Number(e.target.value) })
              }
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <label className="font-mono font-bold uppercase flex justify-between">
              <span>Line Height</span>
              <span>{prefs.lineHeight.toFixed(1)}</span>
            </label>
            <input
              type="range"
              min={1.4}
              max={2.4}
              step={0.1}
              value={prefs.lineHeight}
              onChange={(e) =>
                updatePrefs({ lineHeight: Number(e.target.value) })
              }
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <label className="font-mono font-bold uppercase block">
              Column Width
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["narrow", "medium", "wide"] as const).map((w) => (
                <Button
                  key={w}
                  size="sm"
                  variant={prefs.maxWidth === w ? "default" : "outline"}
                  onClick={() => updatePrefs({ maxWidth: w })}
                  className="capitalize"
                >
                  {w}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t">
            <span className="font-mono font-bold uppercase">
              Highlight Glossary Terms
            </span>
            <input
              type="checkbox"
              checked={prefs.highlightGlossary}
              onChange={(e) =>
                updatePrefs({ highlightGlossary: e.target.checked })
              }
            />
          </div>
        </div>
      )}
    </>
  );
}
