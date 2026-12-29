/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
	forbidden: [
		{
			name: 'no-cross-module-internals',
			severity: 'error',
			comment:
				'Cross-module imports must go through client.ts (interface), types.ts, or schema.ts. ' +
				'Direct import of service/repository/controller/route/validator/client.impl bypasses dependency inversion.',
			from: { path: '^src/modules/([^/]+)/' },
			to: {
				path: '^src/modules/([^/]+)/',
				pathNot: [
					// Same module — always allowed
					'^src/modules/$1/',
					// Cross-module via allowed surface: client interface, types, schema
					'^src/modules/[^/]+/(client|types|schema)\\.ts$',
				],
			},
		},
		{
			name: 'no-shared-to-modules',
			severity: 'error',
			comment:
				'Shared code must not depend on a module. Move module-specific helpers into the module.',
			from: { path: '^src/(shared|config)/' },
			to: { path: '^src/modules/' },
		},
	],
	options: {
		doNotFollow: {
			path: 'node_modules',
		},
		tsPreCompilationDeps: true,
		tsConfig: {
			fileName: 'tsconfig.json',
		},
	},
};
