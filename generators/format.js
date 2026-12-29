import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { ROUTES_PATH, SCHEMAS_PATH } from './register.js';

export const formatModule = ({ moduleName }) => {
	const paths = [
		`src/modules/${moduleName}`,
		`src/framework/containers/${moduleName}.ts`,
		ROUTES_PATH,
		SCHEMAS_PATH,
	].filter((path) => existsSync(path));

	execSync(`bun x biome check --write ${paths.join(' ')}`, { stdio: 'pipe' });
	return 'Files formatted';
};
