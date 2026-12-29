import { formatModule } from './generators/format.js';
import { moduleFilesPrompt, moduleNamePrompt } from './generators/prompts.js';
import { registerRoute, registerSchema } from './generators/register.js';

const TEMPLATES = 'generators/templates/src';

const MODULE_FILES = {
	schema: ['schema'],
	types: ['types'],
	validator: ['validator'],
	repository: ['repository'],
	service: ['service'],
	controller: ['controller'],
	client: ['client', 'client.impl'],
	route: ['route'],
};

const toPascalCase = (value) => value.charAt(0).toUpperCase() + value.slice(1);

const toSnakeCase = (value) =>
	value.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();

const moduleActions = (moduleName, files) => {
	const data = {
		moduleName,
		camelName: moduleName,
		pascalName: toPascalCase(moduleName),
		snakeName: toSnakeCase(moduleName),
	};
	const add = (templateFile, path) => ({
		type: 'add',
		templateFile: `${TEMPLATES}/${templateFile}`,
		path,
		data,
	});

	const actions = Object.entries(MODULE_FILES)
		.filter(([file]) => files.includes(file))
		.flatMap(([, names]) => names)
		.map((name) =>
			add(`module/${name}.ts.hbs`, `src/modules/${moduleName}/${name}.ts`),
		);

	if (files.includes('container')) {
		actions.push(
			add('container/index.ts.hbs', `src/framework/containers/${moduleName}.ts`),
		);
	}
	if (files.includes('schema')) {
		actions.push(registerSchema);
	}
	if (files.includes('route')) {
		actions.push(registerRoute);
	}
	actions.push(formatModule);
	return actions;
};

export default function (plop) {
	plop.setGenerator('module', {
		description: 'Generate a new module and choose its files',
		prompts: [moduleNamePrompt, moduleFilesPrompt],
		actions: ({ moduleName, files }) => moduleActions(moduleName, files),
	});

	plop.setGenerator('module-all', {
		description: 'Generate a new module with all files',
		prompts: [moduleNamePrompt],
		actions: ({ moduleName }) =>
			moduleActions(moduleName, [...Object.keys(MODULE_FILES), 'container']),
	});

	plop.setGenerator('register-route', {
		description: 'Register the route of an existing module',
		prompts: [moduleNamePrompt],
		actions: [registerRoute],
	});

	plop.setGenerator('add-schema', {
		description: 'Register the schema of an existing module',
		prompts: [moduleNamePrompt],
		actions: [registerSchema],
	});
}
