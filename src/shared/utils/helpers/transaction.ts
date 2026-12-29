import type { Database, Transaction } from '@/shared/types/database';

export default class TransactionManager {
	constructor(private readonly db: Database) {}

	run<T>(work: (tx: Transaction) => Promise<T>): Promise<T> {
		return this.db.transaction(work);
	}
}
