import { useAtomValue } from 'jotai';
import { layersStore } from '../../store/layers';
import { createPortal } from 'react-dom';

export function DropIndicator({
	rowRefs,
}: {
	rowRefs: React.RefObject<Map<string, HTMLDivElement>>;
}) {
	const dropTarget = useAtomValue(layersStore.dropTargetAtom);

	if (dropTarget === null) {
		return null;
	}

	const targetRef = rowRefs.current.get(dropTarget.id);

	if (!targetRef) {
		return null;
	}

	const rect = targetRef.getBoundingClientRect();
	const position = dropTarget.position;
	const indicatorWidth = rect.width;
	const indicatorHeight = 1;
	const x = rect.x + (rect.width - indicatorWidth) / 2;
	const y =
		position === 'inside'
			? rect.y + rect.height / 2 - indicatorHeight / 2
			: position === 'above'
				? rect.y - indicatorHeight / 2
				: rect.y + rect.height - indicatorHeight / 2;

	return createPortal(
		<span
			aria-hidden="true"
			className="bg-accent-700 dark:bg-accent-500 pointer-events-none fixed top-0 left-0 flex items-center justify-between"
			style={{
				width: indicatorWidth,
				height: indicatorHeight,
				transform: `translate(${x}px, ${y}px)`,
			}}
		>
			<span className="size-2 rounded-full bg-inherit" />
			<span className="size-2 rounded-full bg-inherit" />
		</span>,
		document.body
	);
}
