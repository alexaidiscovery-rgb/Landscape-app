export const Palette = {
  forest: '#134E4A',
  moss: '#3F8E55',
  meadow: '#6FCF97',
  sand: '#F2E8CF',
  stone: '#C8D1C0',
  clay: '#B9805A',
  night: '#0F172A',
  sky: '#F8FBFF',
  amber: '#F59E0B',
  danger: '#D9463E',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
};

export const Typography = {
  heading: 24,
  subheading: 18,
  body: 16,
  caption: 13,
};

export const StatusColors: Record<string, string> = {
  draft: Palette.stone,
  capturing: Palette.amber,
  'awaiting-upload': Palette.amber,
  processing: Palette.clay,
  ready: Palette.moss,
  approved: Palette.forest,
};
