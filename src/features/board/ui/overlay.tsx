import { useBoardHandlersContext } from '../board-handlers-context';

export function Overlay(props: React.ComponentProps<'div'>) {
	const { handleFigureDrop } = useBoardHandlersContext();

	return <div onDragOver={event => event.preventDefault()} onDrop={handleFigureDrop} {...props} />;
}
