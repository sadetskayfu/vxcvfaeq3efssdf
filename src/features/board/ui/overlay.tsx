import { useBoardContext } from "../board-context";

export function Overlay(props: React.ComponentProps<'div'>) {
    const { handleFigureDrop } = useBoardContext()

	return (
		<div
			onDragOver={event => event.preventDefault()}
			onDrop={handleFigureDrop}
			{...props}
		/>
	);
}
