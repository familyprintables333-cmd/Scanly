export interface PassportSizeSpec {
  id: string;
  title: string;
  subtitle?: string;
  shortLabel: string;
  widthMm: number;
  heightMm: number;
  inchNote?: string;
  recommendedBg: PassportBgId;
  /** Target crown-to-chin ratio relative to photo height (0..1) */
  headRatio: number;
  /** Vertical center of the face oval relative to photo height (0..1) */
  ovalCenterY: number;
  /** Width of face oval relative to photo width (0..1) */
  ovalWidthRatio: number;
}

export type PassportBgId =
  | 'white'
  | 'lightBlue'
  | 'blue'
  | 'darkBlue'
  | 'lightGrey'
  | 'grey'
  | 'red'
  | 'original';

export interface PassportBgOption {
  id: PassportBgId;
  label: string;
  hex: string | null;
  swatchClass: string;
  checkDark: boolean;
}

export const PASSPORT_BG_OPTIONS: PassportBgOption[] = [
  { id: 'white', label: 'White', hex: '#FFFFFF', swatchClass: 'bg-white border-slate-300', checkDark: true },
  { id: 'lightBlue', label: 'Light Blue', hex: '#D6EAF8', swatchClass: 'bg-[#D6EAF8] border-[#9EC5E5]', checkDark: true },
  { id: 'blue', label: 'Blue', hex: '#2B7DE9', swatchClass: 'bg-[#2B7DE9] border-[#1D63C2]', checkDark: false },
  { id: 'darkBlue', label: 'Dark Blue', hex: '#0F3D7A', swatchClass: 'bg-[#0F3D7A] border-[#0A2952]', checkDark: false },
  { id: 'lightGrey', label: 'Light Grey', hex: '#E8ECEF', swatchClass: 'bg-[#E8ECEF] border-slate-300', checkDark: true },
  { id: 'grey', label: 'Grey', hex: '#B8C0C8', swatchClass: 'bg-[#B8C0C8] border-slate-400', checkDark: true },
  { id: 'red', label: 'Red', hex: '#C81E1E', swatchClass: 'bg-[#C81E1E] border-[#991B1B]', checkDark: false },
  {
    id: 'original',
    label: 'Original',
    hex: null,
    swatchClass: 'bg-gradient-to-br from-slate-200 via-white to-slate-300 border-slate-300',
    checkDark: true,
  },
];

export const PASSPORT_SIZES: PassportSizeSpec[] = [
  {
    id: 'standard',
    title: 'Standard 35 × 45 mm',
    subtitle: 'Pakistan, India, UK, EU/Schengen, Australia, Japan',
    shortLabel: '35×45mm',
    widthMm: 35,
    heightMm: 45,
    recommendedBg: 'white',
    headRatio: 0.72,
    ovalCenterY: 0.45,
    ovalWidthRatio: 0.62,
  },
  {
    id: 'usa',
    title: 'USA 51 × 51 mm (2 × 2 in)',
    shortLabel: 'USA',
    widthMm: 51,
    heightMm: 51,
    inchNote: '2 × 2 in',
    recommendedBg: 'white',
    headRatio: 0.60,
    ovalCenterY: 0.44,
    ovalWidthRatio: 0.48,
  },
  {
    id: 'china',
    title: 'China 33 × 48 mm',
    shortLabel: 'China',
    widthMm: 33,
    heightMm: 48,
    recommendedBg: 'white',
    headRatio: 0.64,
    ovalCenterY: 0.46,
    ovalWidthRatio: 0.56,
  },
  {
    id: 'canada',
    title: 'Canada 50 × 70 mm',
    shortLabel: 'Canada',
    widthMm: 50,
    heightMm: 70,
    recommendedBg: 'white',
    headRatio: 0.49,
    ovalCenterY: 0.40,
    ovalWidthRatio: 0.48,
  },
  {
    id: 'uae',
    title: 'UAE 43 × 55 mm',
    shortLabel: 'UAE',
    widthMm: 43,
    heightMm: 55,
    recommendedBg: 'white',
    headRatio: 0.68,
    ovalCenterY: 0.45,
    ovalWidthRatio: 0.58,
  },
];

export function formatDimensions(spec: PassportSizeSpec): string {
  const base = `${spec.widthMm} × ${spec.heightMm} mm`;
  return spec.inchNote ? `${base} (${spec.inchNote})` : base;
}

export function mmToPixels(mm: number, dpi = 300): number {
  return Math.round((mm / 25.4) * dpi);
}
