export const LINE_ANCHOR_NAMES = {
    Start: 'start',
    Center: 'center',
    End: 'end'
} as const

export type LineAnchorName = typeof LINE_ANCHOR_NAMES[keyof typeof LINE_ANCHOR_NAMES]