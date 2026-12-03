import * as React from 'react';
import { type SnappingOptions, createSnappingController } from './controller';

/** Возвращаемый объект и обработчики стабильны между рендерами. */
export function useSnapping(options: SnappingOptions) {
	const ref = React.useRef(options);
	React.useLayoutEffect(() => {
		ref.current = options;
	});
	const [controller] = React.useState(() => createSnappingController(() => ref.current));
	return controller;
}
