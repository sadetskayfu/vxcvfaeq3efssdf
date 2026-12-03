import { Switch } from '@base-ui/react';
import { useTheme } from '@/shared/lib/theme';
import { Icon } from '@/shared/ui/icons';

const STARS =
	'bg-[radial-gradient(1.2px_1.2px_at_12px_9px,#fff_98%,transparent),radial-gradient(1px_1px_at_22px_20px,#fff_98%,transparent),radial-gradient(1.4px_1.4px_at_30px_8px,#fff_98%,transparent),radial-gradient(1px_1px_at_40px_22px,#fff_98%,transparent),radial-gradient(1px_1px_at_46px_12px,#fff_98%,transparent),linear-gradient(180deg,#0f1b3d,#28306b)]';

const CLOUD_SHADOW =
	'[box-shadow:-10px_4px_0_1px_#fff,-20px_6px_0_-1px_#fff,9px_6px_0_-2px_#fff,-4px_-4px_0_-3px_#fff]';

const SPRING = 'ease-[cubic-bezier(0.34,1.45,0.64,1)]';

export function ThemeSwitcher() {
	const { theme, setTheme } = useTheme();

	return (
		<Switch.Root
			aria-label="Переключить тему"
			checked={theme === 'dark'}
			onCheckedChange={checked => setTheme(checked ? 'dark' : 'light')}
			className="group relative box-border inline-flex h-8 w-16 shrink-0 items-center overflow-hidden rounded-full border-0 bg-linear-to-b from-[#4fb6ff] to-[#9fdcff] p-[3px] shadow-[inset_0_2px_5px_rgb(0_0_0/0.18),0_0_0_1px_rgb(0_0_0/0.06)] [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5b9dff] data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50"
		>
			{/* Ночное небо со звёздами */}
			<span
				aria-hidden
				className={`pointer-events-none absolute inset-0 rounded-full opacity-0 transition-opacity duration-500 group-data-[checked]:opacity-100 motion-reduce:transition-none ${STARS}`}
			/>

			{/* Облака: днём видны, ночью уходят вниз */}
			<span
				aria-hidden
				className={`pointer-events-none absolute right-3 -bottom-[3px] size-3.5 rounded-full bg-white opacity-95 transition-all duration-500 group-data-[checked]:translate-y-[26px] group-data-[checked]:opacity-0 motion-reduce:transition-none ${CLOUD_SHADOW}`}
			/>

			<Switch.Thumb
				className={`relative z-10 grid size-[26px] translate-x-0 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffe27a,#ffb300)] shadow-[0_2px_6px_rgb(0_0_0/0.3),0_0_14px_2px_rgb(255_190_0/0.55)] transition-[transform,width,box-shadow] duration-500 ${SPRING} group-active:w-8 group-data-[checked]:translate-x-8 group-data-[checked]:shadow-[0_2px_6px_rgb(0_0_0/0.4),0_0_12px_1px_rgb(200_215_255/0.35)] group-active:group-data-[checked]:translate-x-[26px] motion-reduce:transition-none`}
			>
				{/* Лунная «поверхность» поверх солнечной */}
				<span
					aria-hidden
					className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff,#cfd6ea)] opacity-0 transition-opacity duration-500 group-data-[checked]:opacity-100 motion-reduce:transition-none"
				/>

				<Icon.Sun
					className={`absolute size-4 rotate-0 scale-100 text-amber-700 opacity-100 transition-all duration-500 ${SPRING} group-data-[checked]:rotate-90 group-data-[checked]:scale-[0.4] group-data-[checked]:opacity-0 motion-reduce:transition-none`}
				/>
				<Icon.Moon
					className={`absolute size-4 -rotate-90 scale-[0.4] text-slate-600 opacity-0 transition-all duration-500 ${SPRING} group-data-[checked]:rotate-0 group-data-[checked]:scale-100 group-data-[checked]:opacity-100 motion-reduce:transition-none`}
				/>
			</Switch.Thumb>
		</Switch.Root>
	);
}