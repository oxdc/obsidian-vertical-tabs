import { FileView, Menu, WorkspaceLeaf, WorkspaceParent } from "obsidian";
import { tabCacheStore } from "src/stores/TabCacheStore";
import {
	GroupViewType,
	identifyGroupViewType,
	syncUIForGroupView,
} from "src/models/VTGroupView";

export type TabCompareFn = (a: WorkspaceLeaf, b: WorkspaceLeaf) => number;

export type SortStrategy = {
	compareFn: TabCompareFn;
	reverse: boolean;
};

export function sortTabs(group: WorkspaceParent, sortStrategy: SortStrategy) {
	const activeLeaf = group.children[group.currentTab];
	if (!activeLeaf) return group.children;
	group.children.sort(sortStrategy.compareFn);
	if (sortStrategy.reverse) group.children.reverse();
	group.recomputeChildrenDimensions();
	if (group.selectTab) group.selectTab(activeLeaf);
	if (identifyGroupViewType(group) !== GroupViewType.Default) {
		syncUIForGroupView(group);
	}
	return group.children;
}

export function byTitle(a: WorkspaceLeaf, b: WorkspaceLeaf) {
	return a.getDisplayText().localeCompare(b.getDisplayText());
}

export function byPinned(a: WorkspaceLeaf, b: WorkspaceLeaf) {
	if (a.getViewState().pinned === b.getViewState().pinned) {
		return 0;
	}
	return a.getViewState().pinned ? -1 : 1;
}

export function byActiveTime(a: WorkspaceLeaf, b: WorkspaceLeaf) {
	return (b.activeTime ?? 0) - (a.activeTime ?? 0);
}

export function byFileCreationTime(a: WorkspaceLeaf, b: WorkspaceLeaf) {
	if (a.view instanceof FileView && b.view instanceof FileView) {
		return (a.view.file?.stat.ctime ?? 0) - (b.view.file?.stat.ctime ?? 0);
	}
	return byTitle(a, b);
}

export const sortStrategies: Record<string, SortStrategy> = {
	titleAToZ: { compareFn: byTitle, reverse: false },
	titleZToA: { compareFn: byTitle, reverse: true },
	pinnedAtTop: { compareFn: byPinned, reverse: false },
	pinnedAtBottom: { compareFn: byPinned, reverse: true },
	recentOnTop: { compareFn: byActiveTime, reverse: false },
	recentOnBottom: { compareFn: byActiveTime, reverse: true },
	oldestOnTop: { compareFn: byFileCreationTime, reverse: false },
	oldestOnBottom: { compareFn: byFileCreationTime, reverse: true },
};

export const sortStrategyOptions: Record<string, string> = {
	none: "Disable",
	titleAToZ: "Title (A to Z)",
	titleZToA: "Title (Z to A)",
	pinnedAtTop: "Tab status (pinned first)",
	pinnedAtBottom: "Tab status (pinned last)",
	recentOnTop: "Tab status (recently opened first)",
	recentOnBottom: "Tab status (recently opened last)",
	oldestOnTop: "File created time (old to new)",
	oldestOnBottom: "File created time (new to old)",
};

export const sectionDividers: string[] = [
	"titleAToZ",
	"pinnedAtTop",
	"recentOnTop",
	"oldestOnTop",
];

export function addSortOptionsToMenu(menu: Menu) {
	const { sortStrategy } = tabCacheStore.getState();
	const { setSortStrategy } = tabCacheStore.getActions();
	Object.entries(sortStrategyOptions).forEach(([key, title]) => {
		const strategy = key === "none" ? null : sortStrategies[key];
		if (sectionDividers.includes(key)) menu.addSeparator();
		menu.addItem((item) => {
			item.setTitle(title)
				.onClick(() => setSortStrategy(strategy))
				.setChecked(sortStrategy === strategy);
		});
	});
}

export function serializeSortStrategy(
	strategy: SortStrategy | null | undefined
): string {
	for (const [key, value] of Object.entries(sortStrategies)) {
		if (value === strategy) return key;
	}
	return "none";
}

export function deserializeSortStrategy(name: string): SortStrategy | null {
	return name in sortStrategies ? (sortStrategies[name] as SortStrategy) : null;
}
