import { Toast as BaseToast } from '@base-ui/react/toast';
import { cn } from 'tailwind-variants';

export function ToastViewport({ className, children, ...otherProps }: ToastViewport.Props) {
	return (
		<BaseToast.Portal>
			<BaseToast.Viewport
				className={cn(
					'fixed top-5 w-full',
					className
				)}
				{...otherProps}
			>
				{children}
			</BaseToast.Viewport>
		</BaseToast.Portal>
	);
}

export namespace ToastViewport {
	export type Props = BaseToast.Viewport.Props;
}
