import * as React from 'react';
import { useStore } from 'jotai';
import { useWindowSize } from '@/shared/lib/window-size';
import { stageStore } from '../store/stage';

export function useStageSize() {
	const store = useStore();

	const { windowHeight, windowWidth } = useWindowSize();

	React.useEffect(() => {
		store.set(stageStore.stageSizeAtom, { width: windowWidth, height: windowHeight });
	}, [windowWidth, windowHeight]);
}
