/**
 * Сторона редактора: холст мини-карты, отправка узлов и видимой области в рендер, перетаскивание
 * рамки, автопанорама за краем и колесо. Не знает ни про React, ни про модель узлов: всё нужное
 * приходит через `MinimapControllerOptions`.
 *
 * Порт `excalidraw/.../Minimap/minimap-controller.chunk.ts`.
 */

import { createMinimapEndpoint } from './renderer';
import { getMinimapViewportRect } from './protocol';
import type {
	MinimapBounds,
	MinimapColors,
	MinimapConfig,
	MinimapInMessage,
	MinimapOutMessage,
	MinimapTransform,
	MinimapViewport,
} from './protocol';

/**
 * Автопанорама: пока рамку тащат с указателем за краем мини-карты, холст продолжает ехать туда —
 * на столько размеров видимой области в секунду за каждый пиксель за краем...
 */
const AUTO_PAN_SPEED = 1 / 8;
/** ...но не быстрее стольких размеров в секунду. */
const AUTO_PAN_MAX_SPEED = 3;
/** Мини-карта нарочно в низком разрешении. */
const MAX_DEVICE_PIXEL_RATIO = 2;
/**
 * Предельная доля времени главного потока на кодирование узлов. Если кодирование огромной сцены
 * занимает 2 мс, оно выполняется не чаще раза в 40 мс.
 */
const MAX_ENCODING_LOAD = 0.05;

export type MinimapControllerOptions = {
	/** Элемент, в который вставляется холст мини-карты. Его размер — размер карты. */
	container: HTMLElement;
	/**
	 * Записи узлов (формат в `MinimapRecord`), НОВЫЙ массив на каждый вызов: его буфер передаётся
	 * воркеру. Вызывается с троттлингом после `markElementsDirty`.
	 */
	encodeElements(): Float32Array;
	/**
	 * Подсвеченные узлы в том же формате, НОВЫЙ массив на каждый вызов. Вызывается не чаще раза за
	 * кадр после `markHighlightDirty`. Не задан — подсветки нет.
	 */
	encodeHighlight?(): Float32Array;
	/** Видимая область холста в мире. */
	getViewport(): MinimapViewport;
	/** Сдвинуть холст так, чтобы левый верхний угол видимой области встал в мировую точку. */
	setViewportPosition(x: number, y: number): void;
	/** Начало перетаскивания рамки (например, остановить инерцию холста). */
	onDragStart?(): void;
	/** Колесо над картой (холст под картой не панорамируется). */
	onWheel?(event: WheelEvent): void;
	/** Можно ли сейчас управлять камерой. По умолчанию всегда. */
	isNavigationEnabled?(): boolean;
};

type DragState = {
	pointerId: number;
	/**
	 * Преобразование на начало жеста: по нему указатель переводится в мир всё время перетаскивания.
	 * Карта вписывает содержимое вместе с видимой областью и масштабируется, когда область уезжает за
	 * содержимое; переводить указатель через новое преобразование значило бы кормить жест им же.
	 */
	transform: MinimapTransform;
	/** Указатель в мини-карте, CSS px. */
	x: number;
	y: number;
	/** Смещение указателя (в мире) от левого верхнего угла видимой области. */
	offsetX: number;
	offsetY: number;
	/** Границы, в которых держится видимая область. */
	bounds: MinimapBounds;
	/** Сколько мира уже проехала автопанорама. */
	panX: number;
	panY: number;
	autoPanFrame: number | null;
	autoPanTime: number | null;
};

export class MinimapController {
	private readonly options: MinimapControllerOptions;
	private canvas: HTMLCanvasElement | null = null;
	private worker: Worker | null = null;
	private fallback: ReturnType<typeof createMinimapEndpoint> | null = null;
	private isDestroyed = false;
	private cleanups: (() => void)[] = [];

	private config: MinimapConfig | null = null;
	/** Преобразование последнего нарисованного кадра. */
	private transform: MinimapTransform | null = null;
	/** Габариты узлов последнего нарисованного кадра. */
	private contentBounds: MinimapBounds | null = null;

	private elementsSeq = 0;
	private isElementsDirty = true;
	private isAwaitingFrame = false;
	private nextEncodingAt = 0;
	private encodingTimer: number | null = null;
	private encodingFrame: number | null = null;
	private highlightFrame: number | null = null;

	private drag: DragState | null = null;

	constructor(options: MinimapControllerOptions) {
		this.options = options;
		this.init(typeof Worker !== 'undefined');
	}

	// ---------------------------------------------------------------------------------------------
	// жизненный цикл
	// ---------------------------------------------------------------------------------------------

	private init(useWorker: boolean) {
		const { container } = this.options;
		const canvas = container.ownerDocument.createElement('canvas');

		canvas.style.display = 'block';
		canvas.style.width = '100%';
		canvas.style.height = '100%';
		container.appendChild(canvas);
		this.canvas = canvas;

		const config = this.getConfig();

		this.config = config;

		if (useWorker && 'transferControlToOffscreen' in canvas) {
			try {
				const worker = new Worker(new URL('./minimap.worker.ts', import.meta.url), {
					type: 'module',
				});

				worker.onmessage = (event: MessageEvent<MinimapOutMessage>) => this.onFrame(event.data);
				worker.onerror = () => this.restartOnMainThread();

				const offscreen = canvas.transferControlToOffscreen();

				worker.postMessage({ type: 'init', canvas: offscreen, config }, [offscreen]);
				this.worker = worker;
			} catch (error) {
				console.warn('Minimap: worker is unavailable, rendering on the main thread.', error);

				this.restartOnMainThread();

				return;
			}
		} else {
			const ownerWindow = container.ownerDocument.defaultView ?? window;

			this.fallback = createMinimapEndpoint(message => this.onFrame(message), {
				requestFrame: callback => ownerWindow.requestAnimationFrame(callback),
				cancelFrame: id => ownerWindow.cancelAnimationFrame(id),
			});
			this.fallback.handle({ type: 'init', canvas, config });
		}

		this.subscribe();
		this.syncViewport();
		this.scheduleEncoding();
		this.markHighlightDirty();
	}

	private get ownerWindow() {
		return this.options.container.ownerDocument.defaultView ?? window;
	}

	private subscribe() {
		const { container } = this.options;

		if (typeof ResizeObserver !== 'undefined') {
			const resizeObserver = new ResizeObserver(() => this.syncConfig());

			resizeObserver.observe(container);
			this.cleanups.push(() => resizeObserver.disconnect());
		}

		container.addEventListener('pointerdown', this.onPointerDown);
		container.addEventListener('pointermove', this.onPointerMove);
		container.addEventListener('pointerup', this.onPointerUp);
		container.addEventListener('pointercancel', this.onPointerUp);
		container.addEventListener('lostpointercapture', this.onPointerUp);
		container.addEventListener('wheel', this.onWheel, { passive: false });
		this.cleanups.push(() => {
			container.removeEventListener('pointerdown', this.onPointerDown);
			container.removeEventListener('pointermove', this.onPointerMove);
			container.removeEventListener('pointerup', this.onPointerUp);
			container.removeEventListener('pointercancel', this.onPointerUp);
			container.removeEventListener('lostpointercapture', this.onPointerUp);
			container.removeEventListener('wheel', this.onWheel);
		});
	}

	/** Сносит всё, кроме самого экземпляра, чтобы его можно было перезапустить. */
	private teardown() {
		for (const cleanup of this.cleanups) {
			cleanup();
		}

		this.cleanups = [];

		if (this.encodingTimer !== null) {
			this.ownerWindow.clearTimeout(this.encodingTimer);
			this.encodingTimer = null;
		}

		if (this.encodingFrame !== null) {
			this.ownerWindow.cancelAnimationFrame(this.encodingFrame);
			this.encodingFrame = null;
		}

		if (this.highlightFrame !== null) {
			this.ownerWindow.cancelAnimationFrame(this.highlightFrame);
			this.highlightFrame = null;
		}

		this.worker?.terminate();
		this.worker = null;
		this.fallback?.destroy();
		this.fallback = null;
		// в холст, управление которым передано воркеру, больше не нарисовать
		this.canvas?.remove();
		this.canvas = null;

		this.transform = null;
		this.contentBounds = null;
		this.endDrag();
		this.isElementsDirty = true;
		this.isAwaitingFrame = false;
	}

	private restartOnMainThread() {
		if (this.isDestroyed) {
			return;
		}

		this.teardown();
		this.init(false);
	}

	destroy() {
		this.isDestroyed = true;
		this.teardown();
	}

	// ---------------------------------------------------------------------------------------------
	// редактор → рендер
	// ---------------------------------------------------------------------------------------------

	/** Узлы изменились: перекодировать их при ближайшей возможности. */
	markElementsDirty() {
		this.isElementsDirty = true;
		this.scheduleEncoding();
	}

	/**
	 * Подсвеченные узлы (или их геометрия) изменились. Отправка не ждёт кадра рендера, как узлы:
	 * подсвеченных обычно немного, а выделение должно откликаться сразу.
	 */
	markHighlightDirty() {
		if (
			!this.options.encodeHighlight ||
			this.highlightFrame !== null ||
			(!this.worker && !this.fallback)
		) {
			return;
		}

		this.highlightFrame = this.ownerWindow.requestAnimationFrame(() => {
			this.highlightFrame = null;

			const records = this.options.encodeHighlight?.();

			if (records) {
				this.send({ type: 'highlight', records }, [records.buffer]);
			}
		});
	}

	/** Камера холста сдвинулась или изменила масштаб. */
	syncViewport = () => {
		// зум браузера или перенос окна на другой экран меняют размер в CSS px
		this.syncConfig();
		this.send({ type: 'viewport', viewport: this.options.getViewport() });
	};

	/** Размер, плотность пикселей или цвета (тема) могли измениться. */
	syncConfig = () => {
		const config = this.getConfig();
		const previousConfig = this.config;

		if (
			previousConfig &&
			previousConfig.width === config.width &&
			previousConfig.height === config.height &&
			previousConfig.devicePixelRatio === config.devicePixelRatio &&
			previousConfig.colors.element === config.colors.element &&
			previousConfig.colors.viewport === config.colors.viewport &&
			previousConfig.colors.viewportStroke === config.colors.viewportStroke &&
			previousConfig.colors.highlight === config.colors.highlight
		) {
			return;
		}

		this.config = config;
		this.send({ type: 'config', config });
	};

	private send(message: MinimapInMessage, transfer?: Transferable[]) {
		if (this.worker) {
			this.worker.postMessage(message, transfer ?? []);
		} else {
			this.fallback?.handle(message);
		}
	}

	private getConfig(): MinimapConfig {
		const { container } = this.options;
		const style = this.ownerWindow.getComputedStyle(container);
		const getColor = (name: string, fallback: string) =>
			style.getPropertyValue(name).trim() || fallback;

		const colors: MinimapColors = {
			element: getColor('--minimap-element-color', '#a1a1a1'),
			viewport: getColor('--minimap-viewport-color', 'rgba(150, 100, 90, 0.1)'),
			viewportStroke: getColor('--minimap-viewport-stroke-color', 'rgb(150, 100, 90)'),
			highlight: getColor('--minimap-highlight-color', 'rgb(150, 100, 90)'),
		};

		return {
			width: container.clientWidth,
			height: container.clientHeight,
			devicePixelRatio: Math.min(this.ownerWindow.devicePixelRatio || 1, MAX_DEVICE_PIXEL_RATIO),
			colors,
		};
	}

	private scheduleEncoding() {
		if (
			!this.isElementsDirty ||
			// слать узлы быстрее, чем они рисуются, — только копить очередь
			this.isAwaitingFrame ||
			this.encodingTimer !== null ||
			this.encodingFrame !== null ||
			(!this.worker && !this.fallback)
		) {
			return;
		}

		const ownerWindow = this.ownerWindow;

		const requestFrame = () => {
			this.encodingFrame = ownerWindow.requestAnimationFrame(() => {
				this.encodingFrame = null;
				this.sendElements();
			});
		};

		const delay = this.nextEncodingAt - performance.now();

		if (delay > 0) {
			this.encodingTimer = ownerWindow.setTimeout(() => {
				this.encodingTimer = null;
				requestFrame();
			}, delay);
		} else {
			requestFrame();
		}
	}

	private sendElements() {
		const start = performance.now();
		const records = this.options.encodeElements();
		const duration = performance.now() - start;

		this.nextEncodingAt = start + duration / MAX_ENCODING_LOAD;
		this.isElementsDirty = false;
		this.isAwaitingFrame = true;
		this.send({ type: 'elements', seq: ++this.elementsSeq, records }, [records.buffer]);
	}

	// ---------------------------------------------------------------------------------------------
	// рендер → редактор
	// ---------------------------------------------------------------------------------------------

	private onFrame(message: MinimapOutMessage) {
		if (this.isDestroyed) {
			return;
		}

		this.transform = message.transform;
		this.contentBounds = message.contentBounds;

		if (message.elementsSeq === this.elementsSeq) {
			this.isAwaitingFrame = false;
			this.scheduleEncoding();
		}
	}

	// ---------------------------------------------------------------------------------------------
	// перетаскивание видимой области
	// ---------------------------------------------------------------------------------------------

	private isNavigationEnabled() {
		return this.options.isNavigationEnabled?.() ?? true;
	}

	/** Указатель в мини-карте, CSS px. */
	private getPointerPosition(event: PointerEvent) {
		const { container } = this.options;
		const rect = container.getBoundingClientRect();

		return {
			x: event.clientX - rect.left - container.clientLeft,
			y: event.clientY - rect.top - container.clientTop,
		};
	}

	private onPointerDown = (event: PointerEvent) => {
		if (event.button !== 0 || this.drag || !this.transform || !this.isNavigationEnabled()) {
			return;
		}

		event.preventDefault();
		this.options.onDragStart?.();

		const transform = this.transform;
		const viewport = this.options.getViewport();
		const { x, y } = this.getPointerPosition(event);
		const rect = getMinimapViewportRect(viewport, transform);
		const isOverViewport =
			x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;

		this.drag = {
			pointerId: event.pointerId,
			transform,
			x,
			y,
			// нажатие мимо рамки ставит её центр под указатель
			offsetX: isOverViewport
				? (x - transform.translateX) / transform.scale - viewport.x
				: viewport.width / 2,
			offsetY: isOverViewport
				? (y - transform.translateY) / transform.scale - viewport.y
				: viewport.height / 2,
			bounds: this.getDragBounds(viewport),
			panX: 0,
			panY: 0,
			autoPanFrame: null,
			autoPanTime: null,
		};

		this.options.container.setPointerCapture(event.pointerId);
		this.options.container.dataset.dragging = '';

		if (!isOverViewport) {
			this.moveViewport();
		}
	};

	/**
	 * Видимую область можно утащить на её собственный размер за содержимое, то есть пока содержимое
	 * не уйдёт из вида целиком (или настолько, насколько уже ушло).
	 */
	private getDragBounds(viewport: MinimapViewport): MinimapBounds {
		const { x, y, width, height } = viewport;

		if (!this.contentBounds) {
			return [x, y, x + width, y + height];
		}

		const [minX, minY, maxX, maxY] = this.contentBounds;

		return [
			Math.min(minX - width, x),
			Math.min(minY - height, y),
			Math.max(maxX + width, x + width),
			Math.max(maxY + height, y + height),
		];
	}

	private onPointerMove = (event: PointerEvent) => {
		const { drag } = this;

		if (!drag || drag.pointerId !== event.pointerId) {
			return;
		}

		const { x, y } = this.getPointerPosition(event);

		drag.x = x;
		drag.y = y;
		this.moveViewport();

		if (drag.autoPanFrame === null) {
			this.autoPan(null);
		}
	};

	/** Двигает видимую область туда, куда её тянет указатель. */
	private moveViewport() {
		const { drag } = this;

		if (!drag) {
			return;
		}

		const { transform, bounds } = drag;
		const viewport = this.options.getViewport();

		// Убираем проеханное автопанорамой расстояние, которое ведёт за границы, чтобы его не
		// пришлось «отыгрывать» при движении обратно.
		const constrain = (value: number, min: number, max: number, pan: number) => {
			const constrained = Math.max(min, Math.min(value, max));
			const excess = value - constrained;

			if (excess * pan > 0) {
				pan -= Math.sign(pan) * Math.min(Math.abs(pan), Math.abs(excess));
			}

			return [constrained, pan] as const;
		};

		const rawX = (drag.x - transform.translateX) / transform.scale - drag.offsetX + drag.panX;
		const rawY = (drag.y - transform.translateY) / transform.scale - drag.offsetY + drag.panY;

		const [x, panX] = constrain(rawX, bounds[0], bounds[2] - viewport.width, drag.panX);
		const [y, panY] = constrain(rawY, bounds[1], bounds[3] - viewport.height, drag.panY);

		drag.panX = panX;
		drag.panY = panY;

		this.options.setViewportPosition(x, y);
	}

	/**
	 * Продолжает двигать холст, пока указатель держат за краем мини-карты, тем быстрее, чем дальше:
	 * карта стоит в углу экрана, и указателю может быть некуда дальше ехать.
	 */
	private autoPan = (timestamp: number | null) => {
		const { drag, config } = this;

		if (!drag) {
			return;
		}

		drag.autoPanFrame = null;

		const getSpeed = (position: number, size: number) => {
			const distance = position < 0 ? position : Math.max(position - size, 0);

			return Math.sign(distance) * Math.min(Math.abs(distance) * AUTO_PAN_SPEED, AUTO_PAN_MAX_SPEED);
		};

		const speedX = getSpeed(drag.x, config?.width ?? 0);
		const speedY = getSpeed(drag.y, config?.height ?? 0);

		if (!speedX && !speedY) {
			drag.autoPanTime = null;

			return;
		}

		if (timestamp !== null && drag.autoPanTime !== null) {
			// не больше 0.1 с за кадр: кадры могли стоять на паузе (фоновая вкладка)
			const elapsed = Math.min((timestamp - drag.autoPanTime) / 1000, 0.1);
			const viewport = this.options.getViewport();

			drag.panX += speedX * viewport.width * elapsed;
			drag.panY += speedY * viewport.height * elapsed;
			this.moveViewport();
		}

		drag.autoPanTime = timestamp;
		drag.autoPanFrame = this.ownerWindow.requestAnimationFrame(this.autoPan);
	};

	/** Колесо над картой масштабирует холст вокруг центра и никогда не панорамирует его. */
	private onWheel = (event: WheelEvent) => {
		// иначе холст обработал бы его как колесо над собой
		event.preventDefault();
		event.stopPropagation();

		if (event.deltaY && !this.drag && this.isNavigationEnabled()) {
			this.options.onWheel?.(event);
		}
	};

	private onPointerUp = (event: PointerEvent) => {
		if (this.drag?.pointerId === event.pointerId) {
			this.endDrag();
		}
	};

	private endDrag() {
		const { drag } = this;

		if (!drag) {
			return;
		}

		this.drag = null;

		if (drag.autoPanFrame !== null) {
			this.ownerWindow.cancelAnimationFrame(drag.autoPanFrame);
		}

		delete this.options.container.dataset.dragging;
	}
}
