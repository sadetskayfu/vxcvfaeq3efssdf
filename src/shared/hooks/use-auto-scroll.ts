import * as React from 'react';
import { useStableCallback } from './use-stable-callback';

type Point = { x: number; y: number };

/** Скорость сразу за краем контейнера, px/с. */
const MIN_SPEED = 60;
/** Предельная скорость, px/с. */
const MAX_SPEED = 1500;
/** Прибавка скорости на каждый пиксель за краем, px/с. */
const ACCELERATION = 10;
/** Самый длинный учитываемый кадр, мс: после фриза вкладки список не улетает рывком. */
const MAX_FRAME_TIME = 64;

/** На сколько точка вышла за отрезок [start, end]: < 0 — до начала, > 0 — после конца, 0 — внутри. */
function getOverflowDistance(position: number, start: number, end: number) {
	if (position < start) {
		return position - start;
	}

	if (position > end) {
		return position - end;
	}

	return 0;
}

/** Скорость со знаком: чем дальше курсор за краем, тем быстрее. */
function getSpeed(distance: number) {
	if (distance === 0) {
		return 0;
	}

	return Math.sign(distance) * Math.min(MAX_SPEED, MIN_SPEED + Math.abs(distance) * ACCELERATION);
}

/**
 * Автопрокрутка контейнера, пока курсор во время перетаскивания находится за его пределами.
 * Прокручивает только по осям, где есть переполнение. Цикл на requestAnimationFrame, поэтому
 * прокрутка идёт и когда курсор стоит на месте; когда двигаться некуда, цикл засыпает до
 * следующего `update`.
 *
 * `update(point)` — на каждое движение указателя (клиентские координаты), `stop()` — в конце жеста.
 */
export function useAutoScroll(getContainer: () => HTMLElement | null) {
	const getContainerStable = useStableCallback(getContainer);

	const controller = React.useMemo(() => {
		let pointer: Point | null = null;
		let frameId: number | null = null;
		let lastTime: number | null = null;
		// Дробные остатки сдвига: браузер округляет scrollTop, и медленная прокрутка (< 1px за кадр) иначе стоит.
		let remainderX = 0;
		let remainderY = 0;

		const sleep = () => {
			if (frameId !== null) {
				cancelAnimationFrame(frameId);
			}

			frameId = null;
			lastTime = null;
			remainderX = 0;
			remainderY = 0;
		};

		const tick = (time: number) => {
			frameId = null;

			const container = getContainerStable();

			if (!container || !pointer) {
				sleep();

				return;
			}

			const frameTime = lastTime === null ? 16 : Math.min(time - lastTime, MAX_FRAME_TIME);

			lastTime = time;

			const rect = container.getBoundingClientRect();
			const canScrollX = container.scrollWidth > container.clientWidth;
			const canScrollY = container.scrollHeight > container.clientHeight;

			const speedX = canScrollX ? getSpeed(getOverflowDistance(pointer.x, rect.left, rect.right)) : 0;
			const speedY = canScrollY ? getSpeed(getOverflowDistance(pointer.y, rect.top, rect.bottom)) : 0;

			if (speedX === 0 && speedY === 0) {
				sleep();

				return;
			}

			remainderX += (speedX * frameTime) / 1000;
			remainderY += (speedY * frameTime) / 1000;

			const stepX = Math.trunc(remainderX);
			const stepY = Math.trunc(remainderY);

			remainderX -= stepX;
			remainderY -= stepY;

			const { scrollLeft, scrollTop } = container;

			container.scrollLeft = scrollLeft + stepX;
			container.scrollTop = scrollTop + stepY;

			const isScrolled = container.scrollLeft !== scrollLeft || container.scrollTop !== scrollTop;

			// Упёрлись в край содержимого — ждём следующего движения указателя.
			if (!isScrolled && (stepX !== 0 || stepY !== 0)) {
				sleep();

				return;
			}

			frameId = requestAnimationFrame(tick);
		};

		return {
			update(point: Point) {
				pointer = point;

				if (frameId === null) {
					frameId = requestAnimationFrame(tick);
				}
			},
			stop() {
				pointer = null;
				sleep();
			},
		};
	}, [getContainerStable]);

	React.useEffect(() => controller.stop, [controller]);

	return controller;
}
