export type DesignStyle = 'material' | 'faratar' | 'fantasy' | 'parallax' | 'minimal';

export interface DesignStyleOption {
  id: DesignStyle;
  fa: string;
  en: string;
  descFa: string;
  descEn: string;
}

export const DESIGN_STYLES: DesignStyleOption[] = [
  {
    id: 'material',
    fa: 'متریال',
    en: 'Material',
    descFa: 'گوشه‌های نرم، سایه‌های تمیز',
    descEn: 'Soft corners, clean shadows',
  },
  {
    id: 'faratar',
    fa: 'فراتر',
    en: 'Beyond',
    descFa: 'شیشه مایع، خاک رس، بافت واقعی و عمق سه‌بعدی',
    descEn: 'Liquid glass, clay, real textures and 3D depth',
  },
  {
    id: 'fantasy',
    fa: 'فانتزی',
    en: 'Illustrated',
    descFa: 'تصویرسازی و رنگ طلایی',
    descEn: 'Illustration and gold tones',
  },
  {
    id: 'parallax',
    fa: 'پارالاکس',
    en: 'Parallax',
    descFa: 'لایه‌های عمیق که با اسکرول جابه‌جا می‌شوند',
    descEn: 'Deep layers that move on scroll',
  },
  {
    id: 'minimal',
    fa: 'مینیمال',
    en: 'Minimal',
    descFa: 'ساده و سفید، بدون شلوغی',
    descEn: 'Plain and white, no clutter',
  },
];

export const DEFAULT_DESIGN_STYLE: DesignStyle = 'material';

export function isDesignStyle(value: unknown): value is DesignStyle {
  return DESIGN_STYLES.some((style) => style.id === value);
}

/** Material and Faratar share the Material header layout (search bar, theme switch). */
export function usesMaterialHeader(style: DesignStyle): boolean {
  return style === 'material' || style === 'faratar';
}
