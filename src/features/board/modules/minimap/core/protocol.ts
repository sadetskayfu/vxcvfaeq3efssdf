/**
 * Протокол мини-карты: общий для воркера и для запасного рендера в главном потоке.
 * Модуль ни от чего не зависит, чтобы воркер не тянул за собой приложение.
 *
 * Порт `excalidraw/packages/excalidraw/components/Minimap/minimap-shared.chunk.ts`.
 */

/**
 * Элементы передаются плоским Float32Array записей в МИРОВЫХ координатах: главный поток только
 * копирует по несколько чисел на узел, а габариты, вписывание и рисование уходят в воркер.
 * Каждая запись начинается с вида:
 *
 * - `BOX` и `FRAME`: `kind, centerX, centerY, width, height, angle` (angle — радианы, вокруг центра)
 * - `PATH`: `kind, pointsCount, ...[x, y]` (точки уже в мире)
 */
export const MinimapRecord = {
	/** Заливается блоком. */
	BOX: 0,
	/** Рисуется контуром, чтобы не закрывать содержимое (фреймы, секции). */
	FRAME: 1,
	/** Ломаная. */
	PATH: 2,
} as const;

export const MINIMAP_BOX_RECORD_SIZE = 6;
export const MINIMAP_PATH_RECORD_HEADER_SIZE = 2;

/** Мир → мини-карта (CSS px): `minimap = world * scale + translate`. */
export type MinimapTransform = {
	scale: number;
	translateX: number;
	translateY: number;
};

/** Видимая область холста в мировых координатах. */
export type MinimapViewport = {
	x: number;
	y: number;
	width: number;
	height: number;
};

export type MinimapColors = {
	element: string;
	/** Заливка рамки видимой области (обычно полупрозрачная). */
	viewport: string;
	/** Обводка рамки видимой области; ею же рамка заливается, когда становится крошечной. */
	viewportStroke: string;
	/** Подсвеченные узлы (например, выделенные). */
	highlight: string;
};

export type MinimapConfig = {
	/** CSS px. */
	width: number;
	/** CSS px. */
	height: number;
	devicePixelRatio: number;
	colors: MinimapColors;
};

/** [minX, minY, maxX, maxY] в мире. */
export type MinimapBounds = [minX: number, minY: number, maxX: number, maxY: number];

export type MinimapCanvas = OffscreenCanvas | HTMLCanvasElement;

export type MinimapInMessage =
	| { type: 'init'; canvas: MinimapCanvas; config: MinimapConfig }
	| { type: 'config'; config: MinimapConfig }
	| { type: 'elements'; seq: number; records: Float32Array }
	/**
	 * Подсвеченные узлы в том же формате, что и `elements`. Рисуются поверх силуэтов отдельно от
	 * них: смена выделения не перекодирует сцену и не сбрасывает слой узлов.
	 */
	| { type: 'highlight'; records: Float32Array }
	| { type: 'viewport'; viewport: MinimapViewport };

export type MinimapOutMessage = {
	type: 'frame';
	/** Преобразование, с которым нарисован кадр. */
	transform: MinimapTransform;
	/** `seq` элементов, с которыми нарисован кадр. */
	elementsSeq: number;
	/** Габариты этих элементов в мире (null — элементов нет). */
	contentBounds: MinimapBounds | null;
};

/** CSS px. Не даёт рамке видимой области исчезнуть (и её всё ещё можно схватить). */
export const MINIMAP_MIN_VIEWPORT_SIZE = 6;

/** Рамка видимой области на мини-карте, увеличенная до минимального размера вокруг центра. */
export function getMinimapViewportRect(viewport: MinimapViewport, transform: MinimapTransform) {
	const width = Math.max(viewport.width * transform.scale, MINIMAP_MIN_VIEWPORT_SIZE);
	const height = Math.max(viewport.height * transform.scale, MINIMAP_MIN_VIEWPORT_SIZE);

	return {
		x: (viewport.x + viewport.width / 2) * transform.scale + transform.translateX - width / 2,
		y: (viewport.y + viewport.height / 2) * transform.scale + transform.translateY - height / 2,
		width,
		height,
	};
}
