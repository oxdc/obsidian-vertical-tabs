import { Identifier } from "src/models/VTWorkspace";
import { Table } from "src/stores/IndexedDBWrapper";
import { App, Notice } from "obsidian";

import {
	createDB,
	GroupMetadata,
	GroupMetadataMap,
	GroupResult,
	GroupUpdates,
	Metadata,
	PartialMetadata,
	TabMetadata,
	TabMetadataMap,
	TabResult,
	TabUpdates,
	VaultDB,
} from "./TabMetadataDB";

// An entry with only an id means the DB has no row for it.
const isKnownEmpty = (metadata?: Metadata) => !!metadata && Object.keys(metadata).length === 1;
const withoutKnownEmpty = <T extends Metadata>(metadata?: T) => (isKnownEmpty(metadata) ? undefined : metadata);

type ReadTracker = { written: Set<Identifier>; cleared: boolean };

class MetadataCache<T extends Metadata> {
	private entries = new Map<Identifier, T>();
	private pendingReads = new Set<ReadTracker>();

	has(id: Identifier): boolean {
		return this.entries.has(id);
	}

	get(id: Identifier): T | undefined {
		return this.entries.get(id);
	}

	set(id: Identifier, value: T): void {
		this.entries.set(id, value);
		this.markWritten(id);
	}

	delete(id: Identifier): void {
		this.entries.delete(id);
		this.markWritten(id);
	}

	keys(): IterableIterator<Identifier> {
		return this.entries.keys();
	}

	clear(): void {
		this.entries.clear();
		for (const read of this.pendingReads) read.cleared = true;
	}

	/** Runs a DB read. `isStale(id)` is true once the id was written or deleted after the read started. */
	async track<R>(read: (isStale: (id: Identifier) => boolean) => Promise<R>): Promise<R> {
		const tracker: ReadTracker = { written: new Set(), cleared: false };
		this.pendingReads.add(tracker);
		try {
			return await read((id) => tracker.cleared || tracker.written.has(id));
		} finally {
			this.pendingReads.delete(tracker);
		}
	}

	private markWritten(id: Identifier) {
		for (const read of this.pendingReads) read.written.add(id);
	}
}

class MetadataService {
	private tabDataCache = new MetadataCache<TabMetadata>();
	private groupDataCache = new MetadataCache<GroupMetadata>();
	private app: App | null = null;
	private db: VaultDB | null = null;

	setApp(app: App) {
		this.app = app;
		this.db = createDB(app);
	}

	private get store(): VaultDB {
		if (!this.db) throw new Error("[VerticalTabs] Database accessed before setApp was called.");
		return this.db;
	}

	private hasNotifiedError = false;

	private handleError(operation: string, error: unknown, isMutation = false, notApplied = false) {
		console.error(`[VerticalTabs] IndexedDB ${operation} failed:`, error);
		if (isMutation && !this.hasNotifiedError) {
			this.hasNotifiedError = true;
			new Notice(
				notApplied
					? "Vertical Tabs: could not read tab/group customization from the database, " +
							"so the change was not applied. See the developer console for details."
					: "Vertical Tabs: failed to save tab/group customization to the database. " +
							"Changes may be lost after restart. See the developer console for details.",
				0,
			);
		}
	}

	/** Caches DB rows for uncached ids. Throws on DB errors. */
	private async load<T extends Metadata>(cache: MetadataCache<T>, type: Table<T>, ids: Identifier[]): Promise<void> {
		const toFetch = ids.filter((id) => !cache.has(id));
		if (toFetch.length === 0) return;
		await cache.track(async (isStale) => {
			const rows = await type.bulkGet(toFetch);
			toFetch.forEach((id, index) => {
				if (!isStale(id)) cache.set(id, rows[index] ?? ({ id } as T));
			});
		});
	}

	private async get<T extends Metadata>(
		cache: MetadataCache<T>,
		type: Table<T>,
		id: Identifier,
	): Promise<T | undefined> {
		if (cache.has(id)) return withoutKnownEmpty(cache.get(id));
		try {
			await this.load(cache, type, [id]);
		} catch (error) {
			this.handleError("read", error);
			return undefined;
		}
		return withoutKnownEmpty(cache.get(id));
	}

	private async batchGet<T extends Metadata>(
		cache: MetadataCache<T>,
		type: Table<T>,
		ids: Identifier[],
	): Promise<Map<Identifier, T>> {
		try {
			await this.load(cache, type, ids);
		} catch (error) {
			this.handleError("batch read", error);
		}
		const result = new Map<Identifier, T>();
		for (const id of ids) {
			const metadata = withoutKnownEmpty(cache.get(id));
			if (metadata) result.set(id, metadata);
		}
		return result;
	}

	private async set<T extends Metadata>(
		cache: MetadataCache<T>,
		type: Table<T>,
		id: Identifier,
		data: PartialMetadata<T>,
	): Promise<T | undefined> {
		try {
			await this.load(cache, type, [id]);
		} catch (error) {
			this.handleError("read before write", error, true, true);
			return undefined;
		}
		const fullMetadata = { ...cache.get(id), ...data, id } as T;
		cache.set(id, fullMetadata);
		this.app?.workspace.requestSaveLayout();
		try {
			await type.put(fullMetadata);
		} catch (error) {
			this.handleError("write", error, true);
		}
		return fullMetadata;
	}

	private async delete<T extends Metadata>(cache: MetadataCache<T>, type: Table<T>, id: Identifier): Promise<void> {
		cache.set(id, { id } as T);
		this.app?.workspace.requestSaveLayout();
		try {
			await type.delete(id);
		} catch (error) {
			this.handleError("delete", error, true);
		}
	}

	private async cleanup<T extends Metadata>(
		cache: MetadataCache<T>,
		type: Table<T>,
		activeIDs: Identifier[],
	): Promise<void> {
		for (const id of cache.keys()) {
			if (!activeIDs.includes(id)) cache.delete(id);
		}
		try {
			const allMetadata = await type.toArray();
			const staleIDs = allMetadata
				.filter((metadata) => !activeIDs.includes(metadata.id))
				.map((metadata) => metadata.id);
			if (staleIDs.length > 0) await type.bulkDelete(staleIDs);
		} catch (error) {
			this.handleError("cleanup", error);
		}
	}

	async getTabMetadata(id: Identifier): TabResult {
		return this.get(this.tabDataCache, this.store.tabMetadata, id);
	}

	async batchGetTabMetadata(ids: Identifier[]): Promise<TabMetadataMap> {
		return this.batchGet(this.tabDataCache, this.store.tabMetadata, ids);
	}

	async setTabMetadata(id: Identifier, data: TabUpdates): TabResult {
		return this.set(this.tabDataCache, this.store.tabMetadata, id, data);
	}

	async deleteTabMetadata(id: Identifier): Promise<void> {
		await this.delete(this.tabDataCache, this.store.tabMetadata, id);
	}

	async cleanupStaleTabMetadata(activeIDs: Identifier[]): Promise<void> {
		await this.cleanup(this.tabDataCache, this.store.tabMetadata, activeIDs);
	}

	async getGroupMetadata(id: Identifier): GroupResult {
		return this.get(this.groupDataCache, this.store.groupMetadata, id);
	}

	async batchGetGroupMetadata(ids: Identifier[]): Promise<GroupMetadataMap> {
		return this.batchGet(this.groupDataCache, this.store.groupMetadata, ids);
	}

	async setGroupMetadata(id: Identifier, data: GroupUpdates): GroupResult {
		return this.set(this.groupDataCache, this.store.groupMetadata, id, data);
	}

	async deleteGroupMetadata(id: Identifier): Promise<void> {
		await this.delete(this.groupDataCache, this.store.groupMetadata, id);
	}

	async cleanupStaleGroupMetadata(activeIDs: Identifier[]): Promise<void> {
		await this.cleanup(this.groupDataCache, this.store.groupMetadata, activeIDs);
	}

	async clearAllMetadata(): Promise<void> {
		this.tabDataCache.clear();
		this.groupDataCache.clear();
		try {
			await this.store.tabMetadata.clear();
			await this.store.groupMetadata.clear();
		} catch (error) {
			this.handleError("clear", error);
		}
	}
}

export const metadataService = new MetadataService();
