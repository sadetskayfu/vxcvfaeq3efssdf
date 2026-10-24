export const LOCAL_STORAGE_KEY = 'i-love-cv';
export const BOARDS_LOCAL_STORAGE_KEY = `${LOCAL_STORAGE_KEY}_boards`;
export const ACTIVE_BOARD_ID_LOCAL_STORAGE_KEY = `${LOCAL_STORAGE_KEY}_active-board-id`;
export const BOARD_SETTINGS_LOCAL_STORAGE_KEY = `${LOCAL_STORAGE_KEY}_board-settings`;

export function getNodesLocalStorageKey(boardId: string) {
	return `${LOCAL_STORAGE_KEY}_nodes_${boardId}`;
}
export function getDrawingPresetsLocalStorageKey(boardId: string) {
	return `${LOCAL_STORAGE_KEY}_drawing-presets_${boardId}`;
}
export function getDefaultFigureStylesLocalStorageKey(boardId: string) {
	return `${LOCAL_STORAGE_KEY}_default-figure-styles_${boardId}`;
}
export function getDefaultLineStylesLocalStorageKey(boardId: string) {
	return `${LOCAL_STORAGE_KEY}_default-line-styles_${boardId}`;
}
export function getDefaultTextNodeStylesLocalStorageKey(boardId: string) {
	return `${LOCAL_STORAGE_KEY}_default-text-node-styles_${boardId}`;
}
export function getDefaultFrameStylesLocalStorageKey(boardId: string) {
	return `${LOCAL_STORAGE_KEY}_default-frame-styles_${boardId}`;
}
export function getColorsLocalStorageKey(boardId: string) {
	return `${LOCAL_STORAGE_KEY}_colors_${boardId}`;
}
