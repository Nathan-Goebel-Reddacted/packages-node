import type { ThemeColors } from "./types.js"

const HEX = /^#[0-9a-fA-F]{6}$/
const DECLARATION = /(--[a-zA-Z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})/g

export function serializeColors(colors: ThemeColors): string {
  const lines = Object.entries(colors).map(([key, value]) => `  ${key}: ${value};`)
  return `:root {\n${lines.join("\n")}\n}`
}

/** Reads every `--name: #rrggbb` declaration. Filtering is left to the caller. */
export function parseColors(text: string): ThemeColors {
  const parsed: ThemeColors = {}
  for (const [, key, value] of text.matchAll(DECLARATION)) {
    parsed[key] = value
  }
  return parsed
}

export function isHexColor(value: string): boolean {
  return HEX.test(value)
}

export function randomHex(): string {
  return (
    "#" +
    Math.floor(Math.random() * 0xffffff)
      .toString(16)
      .padStart(6, "0")
  )
}
