export const THEME_STYLES: Record<
  IReaderPreferences["theme"],
  { bg: string; surface: string; text: string; muted: string; border: string }
> = {
  light: {
    bg: "bg-white text-zinc-900",
    surface: "bg-zinc-50 border-zinc-200",
    text: "text-zinc-900",
    muted: "text-zinc-500",
    border: "border-zinc-200",
  },
  sepia: {
    bg: "bg-[#f6efe2] text-[#2b2218]",
    surface: "bg-[#ede2cf] border-[#d6c7ae]",
    text: "text-[#2b2218]",
    muted: "text-[#6e5d49]",
    border: "border-[#d6c7ae]",
  },
  dark: {
    bg: "bg-zinc-900 text-zinc-100",
    surface: "bg-zinc-800 border-zinc-700",
    text: "text-zinc-100",
    muted: "text-zinc-400",
    border: "border-zinc-700",
  },
  night: {
    bg: "bg-black text-zinc-200",
    surface: "bg-zinc-950 border-zinc-800",
    text: "text-zinc-200",
    muted: "text-zinc-500",
    border: "border-zinc-800",
  },
};

export const WIDTH_CLASSES: Record<IReaderPreferences["maxWidth"], string> = {
  narrow: "max-w-2xl",
  medium: "max-w-3xl",
  wide: "max-w-5xl",
};

export const FONT_CLASSES: Record<IReaderPreferences["fontFamily"], string> = {
  serif: "font-serif",
  sans: "font-sans",
  mono: "font-mono",
};
