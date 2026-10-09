// Temporary check helper: lets Node resolve the project's extensionless imports.
import { existsSync, statSync } from 'node:fs';
import { registerHooks } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = 'D:/i-love-cv';

function firstFile(candidates) {
	return candidates.find(candidate => existsSync(candidate) && statSync(candidate).isFile());
}

registerHooks({
	resolve(specifier, context, nextResolve) {
		let base = null;

		if (specifier.startsWith('@/')) {
			base = path.join(ROOT, 'src', specifier.slice(2));
		} else if (specifier.startsWith('.')) {
			base = path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier);
		}

		if (base) {
			const file = firstFile([`${base}.ts`, path.join(base, 'index.ts'), base]);

			if (file) {
				return { url: pathToFileURL(file).href, shortCircuit: true };
			}
		}

		return nextResolve(specifier, context);
	},
});
