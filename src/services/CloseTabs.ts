import {
	App,
	FileView,
	MarkdownView,
	Platform,
	View,
	WorkspaceLeaf,
} from "obsidian";
import { managedLeafStore } from "src/stores/ManagedLeafStore";
import { VERTICAL_TABS_VIEW } from "src/views/VerticalTabsView";

export function closeOthersInGroup(app: App, leaf: WorkspaceLeaf) {
	const parent = leaf.parent;
	parent.children = [leaf];
	parent.selectTab(leaf);
	app.workspace.onLayoutChange();
}

export function closeTabsToTopInGroup(app: App, leaf: WorkspaceLeaf) {
	const parent = leaf.parent;
	const index = parent.children.indexOf(leaf);
	parent.children = parent.children.slice(index);
	parent.selectTab(leaf);
	app.workspace.onLayoutChange();
}

export function closeTabsToBottomInGroup(app: App, leaf: WorkspaceLeaf) {
	const parent = leaf.parent;
	const index = parent.children.indexOf(leaf);
	parent.children = parent.children.slice(0, index + 1);
	parent.selectTab(leaf);
	app.workspace.onLayoutChange();
}

export const SAFE_DETACH_TIMEOUT = 1000;

// Moving and cleaning up tabs can also detach the active leaf.
const internalDetaches = new WeakSet<WorkspaceLeaf>();

export function detachForUpdate(leaf: WorkspaceLeaf) {
	internalDetaches.add(leaf);
	try {
		leaf.detach();
	} finally {
		internalDetaches.delete(leaf);
	}
}

export function safeDetach(leaf: WorkspaceLeaf) {
	if (leaf.view instanceof FileView) {
		leaf.view.isDetachingFromVT = true;
	}
	try {
		detachForUpdate(leaf);
	} catch {
		// ignore
		// Detaching Bases during tab deduplication will cause an error,
		// which is safe to ignore. Potentially a bug in Obsidian v1.9.
		// We would never reach the wrapped method `FileView.prototype.close`
		// at this point.
	}
}

function findRecentTabAcrossGroups(
	app: App,
	closing: WorkspaceLeaf,
	hiddenGroups: string[]
): WorkspaceLeaf | null {
	const workspace = app.workspace;
	const { isManagedLeaf } = managedLeafStore.getActions();
	const eligible = (leaf: WorkspaceLeaf) =>
		leaf.parent &&
		leaf.getRoot() === workspace.rootSplit &&
		leaf.view.getViewType() !== VERTICAL_TABS_VIEW &&
		!internalDetaches.has(leaf) &&
		!(leaf.view instanceof FileView && leaf.view.isDetachingFromVT) &&
		!hiddenGroups.includes(leaf.parent.id) &&
		!isManagedLeaf(app, leaf);

	if (workspace.getActiveViewOfType(View)?.leaf !== closing) return null;
	if (!eligible(closing)) return null;

	let recent: WorkspaceLeaf | null = null;
	let latestTime = 0;
	workspace.iterateRootLeaves((leaf) => {
		if (leaf === closing) return;
		const time = leaf.activeTime ?? 0;
		if (!Number.isFinite(time) || time <= 0 || time < latestTime) return;
		if (!eligible(leaf)) return;
		// A tie doesn't establish which tab the user visited last.
		recent = time === latestTime ? null : leaf;
		latestTime = time;
	});
	return recent;
}

export function activateRecentTabAcrossGroups(
	app: App,
	closing: WorkspaceLeaf,
	hiddenGroups: string[]
) {
	const recent = findRecentTabAcrossGroups(app, closing, hiddenGroups);
	if (!recent) return;
	const editingOnMobile =
		Platform.isMobile &&
		closing.view instanceof MarkdownView &&
		closing.view.editor.hasFocus();
	// Activate before detaching so a neighbor doesn't become the next MRU.
	app.workspace.setActiveLeaf(recent, { focus: true });
	// Mobile selects the view without focusing its editor.
	if (
		editingOnMobile &&
		recent.view instanceof MarkdownView &&
		recent.view.getMode() === "source" &&
		app.workspace.getActiveViewOfType(MarkdownView) === recent.view
	) {
		recent.view.editor.focus();
	}
}

export enum TabClosingBehavior {
	ActiveLeft = "active-left",
	ActiveRight = "active-right",
	ActiveRecent = "active-recent",
	ActiveRecentAcrossGroups = "active-recent-across-groups",
}

export const TabClosingBehaviorOptions: Record<string, string> = {
	[TabClosingBehavior.ActiveLeft]: "The tab on the left",
	[TabClosingBehavior.ActiveRight]: "The tab on the right",
	[TabClosingBehavior.ActiveRecent]: "The most recently active tab",
	[TabClosingBehavior.ActiveRecentAcrossGroups]:
		"The most recently active tab across groups",
};
