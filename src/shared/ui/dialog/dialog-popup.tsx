import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { cn } from 'tailwind-variants';
import { Backdrop } from '@/shared/ui/backdrop';

export function DialogPopup(props: DialogPopup.Props) {
	const { children, className, backdrop, portalTarget, ...otherProps } = props;

	return (
		<BaseDialog.Portal container={portalTarget} onWheel={event => event.stopPropagation()}>
			{backdrop && <BaseDialog.Backdrop render={<Backdrop />} />}
			<BaseDialog.Popup
				className={cn(
					`fixed top-1/2 left-1/2 max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 
					bg-neutral-950 border border-neutral-700 shadow-xl shadow-neutral-950 outline-hidden 
					transition-[scale,opacity,filter] duration-150
					scale-[calc(1-0.1*(var(--nested-dialogs)))]
					after:absolute after:inset-0 after:bg-neutral-950/80 after:opacity-0 after:pointer-events-none after:transition-opacity after:duration-100
					data-nested-dialog-open:after:opacity-100
					data-nested-dialog-open:blur-xs
					data-ending-style:scale-90 data-ending-style:opacity-0 
					data-starting-style:scale-90 data-starting-style:opacity-0
					`,
					className
				)}
				{...otherProps}
			>
				{children}
			</BaseDialog.Popup>
		</BaseDialog.Portal>
	);
}

export namespace DialogPopup {
	export type Props = BaseDialog.Popup.Props & {
		backdrop?: boolean;
		portalTarget?: BaseDialog.Portal.Props['container'];
	};
}
