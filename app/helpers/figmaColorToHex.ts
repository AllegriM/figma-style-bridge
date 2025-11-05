export function figmaColorToHex(color: { r: number; g: number; b: number }) {
  const { r, g, b } = color;
  const toHex = (c: number) => {
    const hex = Math.round(c * 255).toString(16);
    return hex.length === 1 ? "0" + hex : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}
