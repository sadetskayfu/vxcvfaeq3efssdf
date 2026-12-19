/**
 * Воркер мини-карты: рисует в OffscreenCanvas, переданный из главного потока.
 * Подключается через `new Worker(new URL('./minimap.worker.ts', import.meta.url), { type: 'module' })`,
 * Vite сам выносит его в отдельный чанк.
 */

import { createMinimapEndpoint } from './renderer';
import type { MinimapInMessage, MinimapOutMessage } from './protocol';

// В tsconfig нет lib WebWorker: описываем только то, что нужно от области воркера.
const scope = self as unknown as {
	postMessage(message: MinimapOutMessage): void;
	onmessage: ((event: MessageEvent<MinimapInMessage>) => void) | null;
};

const endpoint = createMinimapEndpoint(message => scope.postMessage(message));

scope.onmessage = event => {
	endpoint.handle(event.data);
};
