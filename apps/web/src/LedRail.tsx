import type { CSSProperties } from "react";
import type { Hand } from "@piano-led/protocol";
import type { LedPixelState } from "./device";

const PIXEL_COUNT = 176;

export function LedRail({
  expected,
  played,
  pixels,
  encore = false,
}: {
  expected: ReadonlyMap<number, Hand>;
  played: ReadonlySet<number>;
  pixels: readonly LedPixelState[];
  encore?: boolean;
}) {
  const renderedPixels = Array.from({ length: PIXEL_COUNT }, (_, pixel) => {
    const output = pixels[pixel];
    const midi = output?.midi;
    const hand = midi === undefined ? undefined : expected.get(midi);
    const isPlayed = midi !== undefined && played.has(midi);
    const active =
      output !== undefined && (output.r > 0 || output.g > 0 || output.b > 0);
    const classes = ["led-pixel"];

    if (active) classes.push("led-pixel--active");
    if (hand)
      classes.push(
        `led-pixel--${hand}`,
        isPlayed ? "led-pixel--correct" : "led-pixel--missing",
      );
    else if (isPlayed) classes.push("led-pixel--extra");

    const style = {
      "--pixel-hue": `${(pixel / PIXEL_COUNT) * 320 + 15}deg`,
      "--pixel-color": active
        ? `rgb(${output.r} ${output.g} ${output.b})`
        : "#292c26",
    } as CSSProperties;

    return (
      <i
        className={classes.join(" ")}
        key={pixel}
        title={`Pixel ${pixel}${midi !== undefined ? ` · MIDI ${midi}` : ""}`}
        style={style}
      />
    );
  });

  return (
    <div
      className={`rail-chassis${encore ? " rail--encore" : ""}`}
      aria-label="176-pixel LED rail simulation"
    >
      <div className="rail-screws" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="led-rail">{renderedPixels}</div>
    </div>
  );
}
