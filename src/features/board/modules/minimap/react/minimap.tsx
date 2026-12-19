import * as React from 'react';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { MinimapController } from '../core/controller';
import type { MinimapControllerOptions } from '../core/controller';

export type MinimapProps = Omit<MinimapControllerOptions, 'container'> & {
	className?: string;
	style?: React.CSSProperties;
	'aria-label'?: string;
	/**
	 * Подписки на источники данных: вызывайте `controller.markElementsDirty()` при смене узлов,
	 * `controller.markHighlightDirty()` при смене подсвеченных и `controller.syncViewport()` при
	 * смене камеры. Возвращает отписку.
	 */
	subscribe(controller: MinimapController): () => void;
	/** Значение, при смене которого перечитываются размеры и цвета (например, тема). */
	configKey?: unknown;
};

/**
 * Мини-карта: холст с силуэтами узлов и рамкой видимой области. Рамку можно тащить, клик ставит её
 * центр под указатель, колесо отдаётся в `onWheel`. Цвета берутся из CSS-переменных контейнера
 * `--minimap-element-color`, `--minimap-viewport-color` (заливка рамки),
 * `--minimap-viewport-stroke-color` (обводка рамки) и `--minimap-highlight-color`, размер — из размера контейнера.
 */
export function Minimap({
	className,
	style,
	'aria-label': ariaLabel,
	subscribe,
	configKey,
	encodeElements,
	encodeHighlight,
	getViewport,
	setViewportPosition,
	onDragStart,
	onWheel,
	isNavigationEnabled,
}: MinimapProps) {
	const containerRef = React.useRef<HTMLDivElement>(null);
	const controllerRef = React.useRef<MinimapController | null>(null);

	// Контроллер живёт всё время монтирования и всегда читает свежие колбэки.
	const stableEncodeElements = useStableCallback(encodeElements);
	const stableEncodeHighlight = useStableCallback(
		() => encodeHighlight?.() ?? new Float32Array(0)
	);
	const stableGetViewport = useStableCallback(getViewport);
	const stableSetViewportPosition = useStableCallback(setViewportPosition);
	const stableOnDragStart = useStableCallback(() => onDragStart?.());
	const stableOnWheel = useStableCallback((event: WheelEvent) => onWheel?.(event));
	const stableIsNavigationEnabled = useStableCallback(() => isNavigationEnabled?.() ?? true);
	const stableSubscribe = useStableCallback(subscribe);

	React.useEffect(() => {
		const container = containerRef.current;

		if (!container) {
			return;
		}

		const controller = new MinimapController({
			container,
			encodeElements: stableEncodeElements,
			encodeHighlight: stableEncodeHighlight,
			getViewport: stableGetViewport,
			setViewportPosition: stableSetViewportPosition,
			onDragStart: stableOnDragStart,
			onWheel: stableOnWheel,
			isNavigationEnabled: stableIsNavigationEnabled,
		});
		const unsubscribe = stableSubscribe(controller);

		controllerRef.current = controller;

		return () => {
			unsubscribe();
			controller.destroy();
			controllerRef.current = null;
		};
	}, [
		stableEncodeElements,
		stableEncodeHighlight,
		stableGetViewport,
		stableSetViewportPosition,
		stableOnDragStart,
		stableOnWheel,
		stableIsNavigationEnabled,
		stableSubscribe,
	]);

	React.useEffect(() => {
		controllerRef.current?.syncConfig();
	}, [configKey]);

	return (
		<div
			ref={containerRef}
			role="img"
			aria-label={ariaLabel}
			className={className}
			style={{ touchAction: 'none', userSelect: 'none', overflow: 'hidden', ...style }}
		/>
	);
}
