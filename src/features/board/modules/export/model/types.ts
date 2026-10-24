export const EXPORT_QUALITY_VALUES = [1, 2, 3] as const;
export const EXPORT_FORMAT_VALUES = ['png', 'jpeg', 'svg'] as const;

export type ExportFormat = (typeof EXPORT_FORMAT_VALUES)[number];
export type ExportQuality = (typeof EXPORT_QUALITY_VALUES)[number];
