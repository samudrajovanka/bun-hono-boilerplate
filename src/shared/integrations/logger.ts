export interface Logger {
	info(message: string, ...details: unknown[]): void;
	warn(message: string, ...details: unknown[]): void;
	error(message: string, ...details: unknown[]): void;
}

export default class ConsoleLogger implements Logger {
	info(message: string, ...details: unknown[]) {
		console.info(message, ...details);
	}

	warn(message: string, ...details: unknown[]) {
		console.warn(message, ...details);
	}

	error(message: string, ...details: unknown[]) {
		console.error(message, ...details);
	}
}
