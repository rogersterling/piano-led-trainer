export interface ChordSlot {
  symbol: string;
  barIndex: number;
  slotIndex: number;
  slotsInBar: number;
}

export function parseChordChart(text: string): ChordSlot[] {
  const bars = text
    .replace(/\n/g, " ")
    .split("|")
    .map((bar) => bar.trim())
    .filter(Boolean);

  if (bars.length === 0) throw new Error("Enter at least one chord between bar lines.");

  return bars.flatMap((bar, barIndex) => {
    const symbols = bar.split(/\s+/).filter(Boolean);
    if (symbols.length === 0) return [];
    return symbols.map((symbol, slotIndex) => ({ symbol, barIndex, slotIndex, slotsInBar: symbols.length }));
  });
}
