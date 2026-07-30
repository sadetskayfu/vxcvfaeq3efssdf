import { createRoot } from 'react-dom/client';
import { CursorPositionProvider } from '@/shared/lib/cursor-position';
import { TranslationProvider } from '@/shared/lib/translation';
import { WindowSizeProvider } from '@/shared/lib/window-size';
import { App } from './app';

createRoot(document.getElementById('root')!).render(
	<TranslationProvider defaultLanguage="en">
		<WindowSizeProvider>
			<CursorPositionProvider>
				<App />
			</CursorPositionProvider>
		</WindowSizeProvider>
	</TranslationProvider>
);
