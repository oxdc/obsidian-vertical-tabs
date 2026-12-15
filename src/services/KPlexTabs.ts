import { App, WorkspaceLeaf } from "obsidian";

const KPlex_ROOT = "kplex-embedded-workspace-root";

export function isLeafManagedByKPlex(app: App, leaf: WorkspaceLeaf): boolean {
	return (
		app.plugins.enabledPlugins.has("k-plex") &&
		!!leaf.parent?.containerEl.hasClass(KPlex_ROOT)
	);
}
