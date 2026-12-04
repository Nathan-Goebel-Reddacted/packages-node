/** Numbers are pixels; strings are any CSS length, kept as is. */
export function toLength(value: string | number): string
export function toLength(value: string | number | undefined): string | undefined
export function toLength(value: string | number | undefined): string | undefined {
  return typeof value === "number" ? `${value}px` : value
}
