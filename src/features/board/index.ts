export { Board } from './board';
export { BoardMainMenu } from './ui'
export { boardStore } from './model';
export {
	drawingStore,
	DEFAULT_DRAWING_PRESETS,
	DrawingPresetArraySchema,
	type DrawingPreset,
} from './modules/drawing';
export { historyStore } from './modules/history';
export { backgroundStore } from './modules/background';
export { nodeSelectionStore } from './modules/node-selection';
export { nodesStore, NodesArraySchema, type Node } from './modules/nodes';
export {
	nodeCustomizationStore,
	DEFAULT_LINE_STYLES,
	DEFAULT_SHAPE_STYLES,
	ShapeStylesSchema,
	LineStylesSchema,
	CornerRadiusSchema,
	type ShapeStyles,
	type LineStyles,
	type CornerRadiusValue,
} from './modules/node-customization';
