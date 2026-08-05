import { Toast as BaseToast } from '@base-ui/react/toast';
import { cn } from 'tailwind-variants';
import { Icon } from '@/shared/ui/icons';
import './toast.css';

export function Toast({ className, severity, ...otherProps }: Toast.Props) {
	return (
		<BaseToast.Root
			className={cn(
				`toast group w-80 max-w-[calc(100vw-1rem)] absolute top-0 left-1/2 -translate-x-1/2 select-none
                bg-neutral-950 border rounded-none
                focus-visible:outlne-2 focus-visible:outline-white focus-visible:-outline-offset-1
                data-[severity="success"]:text-green-400
                data-[severity="error"]:text-red-400`,
				className
			)}
			swipeDirection={['up', 'right']}
			data-severity={severity}
			{...otherProps}
		>
			<BaseToast.Content
				className={cn(
					`px-4 py-3 overflow-hidden 
                    transition-opacity duration-150 ease-out  
                    data-behind:opacity-0 data-expanded:opacity-100
                    group-data-[severity="success"]:bg-green-200/10
                    group-data-[severity="error"]:bg-red-200/10`
				)}
			>
				<div className="flex items-center gap-x-4">
					{severity === 'success' && <Icon.CircleCheckBig className="text-[20px]" />}
					{severity === 'error' && <Icon.CircleX className="text-[20px]" />}
					<BaseToast.Title />
				</div>
				<BaseToast.Description
					className={cn(
						`pl-9 mt-2 text-xs
                        group-data-[severity="success"]:text-green-400/50
                        group-data-[severity="error"]:text-red-400/50`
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
