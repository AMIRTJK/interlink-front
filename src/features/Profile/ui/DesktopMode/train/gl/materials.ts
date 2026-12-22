export interface ISurface {
  tint: [number, number, number];
  rough: number;
  metal: number;
  coat: number;
  /** Насколько свет проникает внутрь: сахар, мякоть, ткань, бумага. */
  soft: number;
  bump: number;
  kind: "solid" | "glass" | "liquid";
}

const solid = (
  tint: [number, number, number], rough: number, metal = 0, coat = 0, soft = 0, bump = 1,
): ISurface => ({ tint, rough, metal, coat, soft, bump, kind: "solid" });

export const TEA_SURFACE: ISurface = {
  tint: [0.80, 0.47, 0.01], rough: 0, metal: 0, coat: 0, soft: 0, bump: 0, kind: "liquid",
};

/** Значения из материалов сцены Blender; у предметов с фотокартами tint — поправка к карте. */
export const SURFACES: Record<string, ISurface> = {
  silver: solid([0.86, 0.83, 0.78], 0.17, 1),
  brass: solid([0.86, 0.62, 0.3], 0.24, 1),
  tortoise: solid([0.1, 0.035, 0.012], 0.18, 0, 1),
  pen_body: solid([0.012, 0.02, 0.03], 0.14, 0, 1),
  sugar: solid([0.93, 0.92, 0.88], 0.6, 0, 0, 0.8),
  ticket: solid([0.82, 0.83, 0.86], 1, 0, 0, 0.35),
  book_encyclopedia_set_01_cover: solid([1, 1, 1], 1),
  book_encyclopedia_set_01_paper: solid([1, 1, 1], 1, 0, 0, 0.3),
  food_apple_01: solid([1, 1, 1], 1, 0, 0, 0.35),
  lemon: solid([1.08, 1.05, 1.1], 1, 0, 0, 0.6, 0.6),
  tea_set_01: solid([1, 1, 1], 1),
  throw_pillows_01: solid([0.82, 0.8, 0.8], 1, 0, 0, 0.3),
  glass: { tint: [0.92, 0.97, 0.96], rough: 0, metal: 0, coat: 0, soft: 0, bump: 0, kind: "glass" },
  lens: { tint: [0.96, 0.98, 0.98], rough: 0, metal: 0, coat: 0, soft: 0, bump: 0, kind: "glass" },
  tea: TEA_SURFACE,
};

export const FALLBACK_SURFACE = solid([0.5, 0.5, 0.5], 0.6);
