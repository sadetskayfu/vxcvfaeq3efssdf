export type ShapeMode = 'rectangle-creation' | 'ellipse-creation'
export type LineMode = 'line-creation' | 'arrow-creation'
export type DrawingMode = 'pen' | 'eraser' | 'precision-eraser'
export type PopoverType = 'shapes' | 'lines' | 'drawing'

export type Mode =
	| 'idle'
	| 'selection'
	| ShapeMode
	| LineMode
	| DrawingMode
