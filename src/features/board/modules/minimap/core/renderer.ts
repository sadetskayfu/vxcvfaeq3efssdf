/**
 * Рендер мини-карты и точка приёма сообщений: работает в воркере или, где OffscreenCanvas
 * недоступен, в главном потоке. Ни от чего, кроме протокола, не зависит.
 *
 * Порт `excalidraw/.../Minimap/minimap-shared.chunk.ts` (без блокировки преобразования:
 * у доски нет ограничений прокрутки).
 */

import {
	getMinimapViewportRect,
	MINIMAP_BOX_RECORD_SIZE,
	MINIMAP_PATH_RECORD_HEADER_SIZE,
	MinimapRecord,
} from './protocol';
import type {
	MinimapBounds,
	MinimapCanvas,
	MinimapConfig,
	MinimapInMessage,
	MinimapOutMessage,
	MinimapTransform,
	MinimapViewport,
} from './protocol';

/** CSS px: отступ содержимого от края мини-карты. */
const PADDING = 8;
/** CSS px: крошечные узлы остаются видны. */
const MIN_BLOCK_SIZE = 1.5;
/** CSS px. */
const PATH_WIDTH = 1.25;
/** CSS px. */
const VIEWPORT_STROKE_WIDTH = 1;
/**
 * Рамка видимой области заливается полупрозрачным цветом, чтобы узлы под ней просвечивали, но чем
 * она меньше, тем плотнее заливается цветом обводки, иначе теряется среди узлов. Доли размера мини-карты
 * (большая сторона области к соответствующей стороне карты): непрозрачна от первой и меньше,
 * обычная прозрачность от второй и больше.
 */
const VIEWPORT_OPAQUE_SIZE = 0.05;
const VIEWPORT_TRANSLUCENT_SIZE = 0.12;

type Context2D = OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D | null;

const isSameTransform = (a: MinimapTransform | null, b: MinimapTransform) =>
	!!a && a.scale === b.scale && a.translateX === b.translateX && a.translateY === b.translateY;

function getRecordsBounds(records: Float32Array): MinimapBounds | null {
	let minX = Infinity;
	let minY = Infinity;
	let maxX = -Infinity;
	let maxY = -Infinity;

	let index = 0;

	while (index < records.length) {
		if (records[index] === MinimapRecord.PATH) {
			const count = records[index + 1];
			const points = index + MINIMAP_PATH_RECORD_HEADER_SIZE;

			for (let point = 0; point < count; point++) {
				const x = records[points + point * 2];
				const y = records[points + point * 2 + 1];

				minX = Math.min(minX, x);
				minY = Math.min(minY, y);
				maxX = Math.max(maxX, x);
				maxY = Math.max(maxY, y);
			}

			index += MINIMAP_PATH_RECORD_HEADER_SIZE + count * 2;
			continue;
		}

		const centerX = records[index + 1];
		const centerY = records[index + 2];
		const halfWidth = Math.abs(records[index + 3]) / 2;
		const halfHeight = Math.abs(records[index + 4]) / 2;
		const angle = records[index + 5];
		// AABB прямоугольника, повёрнутого вокруг центра
		const cos = Math.abs(Math.cos(angle));
		const sin = Math.abs(Math.sin(angle));
		const extentX = halfWidth * cos + halfHeight * sin;
		const extentY = halfWidth * sin + halfHeight * cos;

		minX = Math.min(minX, centerX - extentX);
		minY = Math.min(minY, centerY - extentY);
		maxX = Math.max(maxX, centerX + extentX);
		maxY = Math.max(maxY, centerY + extentY);

		index += MINIMAP_BOX_RECORD_SIZE;
	}

	return Number.isFinite(minX) ? [minX, minY, maxX, maxY] : null;
}

/**
 * Рисует записи цветом `color`: BOX — заливкой, FRAME — контуром, PATH — ломаной.
 * Оставляет контекст в преобразовании `devicePixelRatio`.
 */
function drawRecords(
	context: NonNullable<Context2D>,
	records: Float32Array,
	transform: MinimapTransform,
	devicePixelRatio: number,
	color: string
) {
	const { scale, translateX, translateY } = transform;

	context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
	context.fillStyle = color;
	context.strokeStyle = color;
	context.lineWidth = PATH_WIDTH;
	context.lineJoin = 'round';
	context.lineCap = 'round';

	let index = 0;

	while (index < records.length) {
		const kind = records[index];

		if (kind === MinimapRecord.PATH) {
			const count = records[index + 1];
			const points = index + MINIMAP_PATH_RECORD_HEADER_SIZE;

			context.beginPath();

			for (let point = 0; point < count; point++) {
				const x = records[points + point * 2] * scale + translateX;
				const y = records[points + point * 2 + 1] * scale + translateY;

				if (point === 0) {
					context.moveTo(x, y);
				} else {
					context.lineTo(x, y);
				}
			}

			if (count === 1) {
				// точка
				context.lineTo(records[points] * scale + translateX, records[points + 1] * scale + translateY);
			}

			context.stroke();

			index += MINIMAP_PATH_RECORD_HEADER_SIZE + count * 2;
			continue;
		}

		const centerX = records[index + 1] * scale + translateX;
		const centerY = records[index + 2] * scale + translateY;
		const width = Math.max(Math.abs(records[index + 3]) * scale, MIN_BLOCK_SIZE);
		const height = Math.max(Math.abs(records[index + 4]) * scale, MIN_BLOCK_SIZE);
		const angle = records[index + 5];

		if (angle) {
			context.translate(centerX, centerY);
			context.rotate(angle);
			context.translate(-centerX, -centerY);
		}

		if (kind === MinimapRecord.FRAME) {
			context.strokeRect(centerX - width / 2, centerY - height / 2, width, height);
		} else {
			context.fillRect(centerX - width / 2, centerY - height / 2, width, height);
		}

		if (angle) {
			context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
		}

		index += MINIMAP_BOX_RECORD_SIZE;
	}
}

class MinimapRenderer {
	private readonly canvas: MinimapCanvas;
	private config: MinimapConfig;
	private readonly context: Context2D;
	/** Узлы, нарисованные с `layerTransform`: панорама и зум не перерисовывают каждый узел. */
	private readonly layer: MinimapCanvas;
	private readonly layerContext: Context2D;
	private layerTransform: MinimapTransform | null = null;

	private records: Float32Array = new Float32Array(0);
	/** Подсвеченные узлы: рисуются поверх слоя каждый кадр (их обычно немного). */
	private highlightRecords: Float32Array = new Float32Array(0);
	private contentBounds: MinimapBounds | null = null;
	private viewport: MinimapViewport | null = null;

	constructor(canvas: MinimapCanvas, config: MinimapConfig) {
		this.canvas = canvas;
		this.config = config;
		this.context = canvas.getContext('2d') as Context2D;
		this.layer =
			typeof OffscreenCanvas !== 'undefined'
				? new OffscreenCanvas(1, 1)
				: (canvas as HTMLCanvasElement).ownerDocument.createElement('canvas');
		this.layerContext = this.layer.getContext('2d') as Context2D;
		this.resize();
	}

	setConfig(config: MinimapConfig) {
		this.config = config;
		this.resize();
	}

	setElements(records: Float32Array) {
		this.records = records;
		this.contentBounds = getRecordsBounds(records);
		this.layerTransform = null;
	}

	setHighlight(records: Float32Array) {
		this.highlightRecords = records;
	}

	setViewport(viewport: MinimapViewport) {
		this.viewport = viewport;
	}

	getContentBounds() {
		return this.contentBounds;
	}

	private resize() {
		const { width, height, devicePixelRatio } = this.config;

		for (const canvas of [this.canvas, this.layer]) {
			canvas.width = Math.max(1, Math.round(width * devicePixelRatio));
			canvas.height = Math.max(1, Math.round(height * devicePixelRatio));
		}

		this.layerTransform = null;
	}

	/** Вписывает в мини-карту содержимое вместе с видимой областью. */
	private getTransform(): MinimapTransform {
		let [minX, minY, maxX, maxY] = this.contentBounds ?? [Infinity, Infinity, -Infinity, -Infinity];

		if (this.viewport) {
			minX = Math.min(minX, this.viewport.x);
			minY = Math.min(minY, this.viewport.y);
			maxX = Math.max(maxX, this.viewport.x + this.viewport.width);
			maxY = Math.max(maxY, this.viewport.y + this.viewport.height);
		}

		const { width, height } = this.config;

		if (!Number.isFinite(minX)) {
			return { scale: 1, translateX: width / 2, translateY: height / 2 };
		}

		const scale = Math.min(
			Math.max(width - PADDING * 2, 1) / Math.max(maxX - minX, 1),
			Math.max(height - PADDING * 2, 1) / Math.max(maxY - minY, 1)
		);

		return {
			scale,
			translateX: width / 2 - ((minX + maxX) / 2) * scale,
			translateY: height / 2 - ((minY + maxY) / 2) * scale,
		};
	}

	private renderLayer(transform: MinimapTransform) {
		const context = this.layerContext;

		if (!context) {
			return;
		}

		context.setTransform(1, 0, 0, 1, 0, 0);
		context.clearRect(0, 0, this.layer.width, this.layer.height);
		drawRecords(context, this.records, transform, this.config.devicePixelRatio, this.config.colors.element);

		this.layerTransform = transform;
	}

	render(): MinimapTransform {
		const transform = this.getTransform();
		const context = this.context;

		if (!context) {
			return transform;
		}

		if (!isSameTransform(this.layerTransform, transform)) {
			this.renderLayer(transform);
		}

		const { devicePixelRatio, colors } = this.config;

		context.setTransform(1, 0, 0, 1, 0, 0);
		context.clearRect(0, 0, this.canvas.width, this.canvas.height);
		context.drawImage(this.layer, 0, 0);

		if (this.highlightRecords.length > 0) {
			drawRecords(context, this.highlightRecords, transform, devicePixelRatio, colors.highlight);
		}

		if (this.viewport) {
			const { x, y, width, height } = getMinimapViewportRect(this.viewport, transform);
			const size = Math.max(width / this.config.width, height / this.config.height);
			const translucency = Math.min(
				Math.max(
					(size - VIEWPORT_OPAQUE_SIZE) / (VIEWPORT_TRANSLUCENT_SIZE - VIEWPORT_OPAQUE_SIZE),
					0
				),
				1
			);

			context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
			context.beginPath();
			context.roundRect(x, y, width, height, 2);
			context.fillStyle = colors.viewport;
			context.fill();

			if (translucency < 1) {
				context.globalAlpha = 1 - translucency;
				context.fillStyle = colors.viewportStroke;
				context.fill();
				context.globalAlpha = 1;
			}

			// обводка внутри рамки, чтобы не вылезать за неё
			const inset = VIEWPORT_STROKE_WIDTH / 2;

			context.beginPath();
			context.roundRect(x + inset, y + inset, width - inset * 2, height - inset * 2, 2);
			context.lineWidth = VIEWPORT_STROKE_WIDTH;
			context.strokeStyle = colors.viewportStroke;
			context.stroke();
		}

		return transform;
	}
}

export type MinimapScheduler = {
	requestFrame: (callback: () => void) => number;
	cancelFrame: (id: number) => void;
};

/** Планировщик глобальной области (то есть воркера). */
const defaultScheduler: MinimapScheduler = {
	requestFrame: callback =>
		typeof requestAnimationFrame === 'function'
			? requestAnimationFrame(callback)
			: (setTimeout(callback, 16) as unknown as number),
	cancelFrame: id => {
		if (typeof cancelAnimationFrame === 'function') {
			cancelAnimationFrame(id);
		} else {
			clearTimeout(id);
		}
	},
};

/**
 * Принимает сообщения редактора и рисует не чаще раза за кадр. Отвечает редактору только когда
 * отрисованы новые элементы (можно слать следующие) или сменилось преобразование (чтобы
 * переводить указатель в мир), а не на каждый кадр панорамы.
 */
export function createMinimapEndpoint(
	postMessage: (message: MinimapOutMessage) => void,
	{ requestFrame, cancelFrame }: MinimapScheduler = defaultScheduler
) {
	let renderer: MinimapRenderer | null = null;
	let frameId: number | null = null;
	let elementsSeq = -1;
	let reportedSeq = -1;
	let reportedTransform: MinimapTransform | null = null;

	const render = () => {
		frameId = null;

		// До первых элементов ничего не рисуем: карта, вписанная только в видимую область,
		// лишь мелькнула бы.
		if (!renderer || elementsSeq < 0) {
			return;
		}

		const transform = renderer.render();

		if (reportedSeq !== elementsSeq || !isSameTransform(reportedTransform, transform)) {
			reportedSeq = elementsSeq;
			reportedTransform = transform;
			postMessage({
				type: 'frame',
				transform,
				elementsSeq,
				contentBounds: renderer.getContentBounds(),
			});
		}
	};

	return {
		handle(message: MinimapInMessage) {
			switch (message.type) {
				case 'init':
					renderer = new MinimapRenderer(message.canvas, message.config);
					break;
				case 'config':
					renderer?.setConfig(message.config);
					break;
				case 'elements':
					elementsSeq = message.seq;
					renderer?.setElements(message.records);
					break;
				case 'highlight':
					renderer?.setHighlight(message.records);
					break;
				case 'viewport':
					renderer?.setViewport(message.viewport);
					break;
			}

			if (frameId === null) {
				frameId = requestFrame(render);
			}
		},
		destroy() {
			if (frameId !== null) {
				cancelFrame(frameId);
				frameId = null;
			}

			renderer = null;
		},
	};
}
