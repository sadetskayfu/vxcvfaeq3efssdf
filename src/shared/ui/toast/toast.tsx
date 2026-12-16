import { Toast as BaseToast } from '@base-ui/react/toast';
import { cn } from 'tailwind-variants';
import { Icon } from '@/shared/ui/icons';
import './toast.css';

export function Toast({ className, severity, ...otherProps }: Toast.Props) {
	return (
		<BaseToast.Root
			className={cn(
				`toast group focus-visible:outlne-2 absolute top-0 left-1/2 w-80 max-w-[calc(100vw-1rem)] -translate-x-1/2 rounded-none border bg-neutral-950 select-none focus-visible:-outline-offset-1 focus-visible:outline-white data-[severity="error"]:text-red-400 data-[severity="success"]:text-green-400`,
				className
			)}
			swipeDirection={['up', 'right']}
			data-severity={severity}
			{...otherProps}
		>
			<BaseToast.Content
				className={cn(
					`overflow-hidden px-4 py-3 transition-opacity duration-150 ease-out group-data-[severity="error"]:bg-red-200/10 group-data-[severity="success"]:bg-green-200/10 data-behind:opacity-0 data-expanded:opacity-100`
				)}
			>
				<div className="flex items-center gap-x-4">
					{severity === 'success' && <Icon.CircleCheckBig className="text-[20px]" />}
					{severity === 'error' && <Icon.CircleX className="text-[20px]" />}
					<BaseToast.Title />
				</div>
				<BaseToast.Description
					className={cn(
						`mt-2 pl-9 text-xs group-data-[severity="error"]:text-red-400/50 group-data-[severity="success"]:text-green-400/50`
					)}
				/>
			</BaseToast.Content>
		</BaseToast.Root>
	);
}

export namespace Toast {
	export type Props = BaseToast.Root.Props & {
		severity?: 'info' | 'success' | 'warning' | 'error';
	};
}
