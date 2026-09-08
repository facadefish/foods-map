export const DEFAULT_TERRAIN_PAINT = {
  'raster-opacity': 1.0,
  'raster-saturation': 0,
  'raster-contrast': 0,
  'raster-brightness-min': 0,
  'raster-brightness-max': 1,
  'raster-hue-rotate': 0,
};

export const DYNASTY_TERRAIN_PAINT = {
  先秦: { ...DEFAULT_TERRAIN_PAINT, 'raster-saturation': -0.36, 'raster-contrast': -0.04, 'raster-brightness-min': 0.02, 'raster-brightness-max': 0.95, 'raster-hue-rotate': -14 },
  秦汉: { ...DEFAULT_TERRAIN_PAINT, 'raster-saturation': -0.22, 'raster-contrast': 0.04, 'raster-brightness-min': 0, 'raster-brightness-max': 0.98, 'raster-hue-rotate': 8 },
  魏晋南北朝: { ...DEFAULT_TERRAIN_PAINT, 'raster-saturation': -0.48, 'raster-contrast': -0.02, 'raster-brightness-min': 0.03, 'raster-brightness-max': 0.94, 'raster-hue-rotate': -7 },
  隋唐: { ...DEFAULT_TERRAIN_PAINT, 'raster-saturation': -0.16, 'raster-contrast': 0.06, 'raster-brightness-min': 0, 'raster-brightness-max': 0.99, 'raster-hue-rotate': 12 },
  宋元: { ...DEFAULT_TERRAIN_PAINT, 'raster-saturation': -0.28, 'raster-contrast': 0.02, 'raster-brightness-min': 0.01, 'raster-brightness-max': 0.97, 'raster-hue-rotate': 3 },
  明清: { ...DEFAULT_TERRAIN_PAINT, 'raster-saturation': -0.40, 'raster-contrast': 0.03, 'raster-brightness-min': 0.025, 'raster-brightness-max': 0.95, 'raster-hue-rotate': 16 },
};
