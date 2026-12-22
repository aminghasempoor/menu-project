export const palettes = ["default", "midnight", "sage", "terracotta", "asphalt", "dusk", "ocean"] as const;
export const paletteStorageKey = "menulita:palette";

export type Palette = (typeof palettes)[number];

export function isPalette(value: unknown): value is Palette {
    return palettes.some((palette) => palette === value);
}
