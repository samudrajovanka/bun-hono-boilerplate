import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const API_VERSION = 'v1';
export const SCHEMAS_PATH = 'src/schemas/index.ts';
export const ROUTES_PATH = `src/framework/routes/${API_VERSION}.ts`;

const IMPORT_START = '// [IMPORT_ROUTE_START]';
const IMPORT_END = '// [IMPORT_ROUTE_END]';
const REGISTRATION_START = '// [ROUTE_REGISTRATION_START]';
const REGISTRATION_END = '// [ROUTE_REGISTRATION_END]';

const readLines = (path) => {
	const content = readFileSync(path, 'utf-8');
	return {
		eol: content.includes('\r\n') ? '\r\n' : '\n',
		lines: content.trimEnd().split(/\r?\n/),
	};
};

const writeLines = (path, lines, eol) =>
	writeFileSync(path, lines.join(eol) + eol);

const assertModuleFile = (moduleName, file) => {
	const path = `src/modules/${moduleName}/${file}`;
	if (!existsSync(path)) {
		throw new Error(`${path} does not exist`);
	}
};

const markerIndex = (lines, marker) => {
	const index = lines.findIndex((line) => line.trim() === marker);
	if (index === -1) {
		throw new Error(`Marker "${marker}" is missing in ${ROUTES_PATH}`);
	}
	return index;
};

const modulePath = (line) => line.match(/from '([^']+)'/)?.[1];

const insertSorted = (lines, newLine, start, end) => {
	let position = start;
	for (let i = start; i < end; i++) {
		const path = modulePath(lines[i]);
		if (path && path < modulePath(newLine)) {
			position = i + 1;
		}
	}
	return lines.toSpliced(position, 0, newLine);
};

export const registerSchema = ({ moduleName }) => {
	assertModuleFile(moduleName, 'schema.ts');
	const exportLine = `export * from '@/modules/${moduleName}/schema';`;
	const { lines, eol } = readLines(SCHEMAS_PATH);
	if (lines.includes(exportLine)) {
		return 'Schema already registered';
	}
	writeLines(
		SCHEMAS_PATH,
		insertSorted(lines, exportLine, 0, lines.length),
		eol,
	);
	return `Schema registered in ${SCHEMAS_PATH}`;
};

export const registerRoute = ({ moduleName }) => {
	assertModuleFile(moduleName, 'route.ts');
	const importLine = `import ${moduleName}Route from '@/modules/${moduleName}/route';`;
	const routeLine = `${API_VERSION}Routes.route('/${moduleName}', ${moduleName}Route);`;
	const { lines, eol } = readLines(ROUTES_PATH);
	if (lines.includes(importLine)) {
		return 'Route already registered';
	}

	markerIndex(lines, REGISTRATION_START);
	const withImport = insertSorted(
		lines,
		importLine,
		markerIndex(lines, IMPORT_START) + 1,
		markerIndex(lines, IMPORT_END),
	);
	writeLines(
		ROUTES_PATH,
		withImport.toSpliced(
			markerIndex(withImport, REGISTRATION_END),
			0,
			routeLine,
		),
		eol,
	);
	return `Route registered at /api/${API_VERSION}/${moduleName}`;
};
