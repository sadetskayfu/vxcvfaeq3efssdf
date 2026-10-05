export const FRAME_RATIO_KEYS = ['A4 Portrait', 'A4 Landscape', '16:9', '4:3', '1:1'] as const

export type FrameRatio = typeof FRAME_RATIO_KEYS[number]

export const FRAME_RATIONS: Record<FrameRatio, number> = {
    'A4 Portrait': 1 / Math.SQRT2,
    'A4 Landscape': Math.SQRT2,
    '4:3': 4 / 3,
    '16:9': 16 / 9,
    '1:1': 1
}
