import ObsidianVerticalTabs from "src/main";
import { tabCacheStore } from "src/stores/TabCacheStore";
import { sortStrategies, sortStrategyOptions } from "src/services/SortTabs";

export function registerTabSortingCommands(plugin: ObsidianVerticalTabs) {
	const { setSortStrategy } = tabCacheStore.getActions();
	return [
		plugin.addCommand({
			id: "disable-tab-sorting",
			name: "Disable tab sorting",
			callback: () => setSortStrategy(null),
		}),
		plugin.addCommand({
			id: "sort-tabs-title-a-to-z",
			name: `Sort tabs: ${sortStrategyOptions.titleAToZ}`,
			callback: () => setSortStrategy(sortStrategies.titleAToZ),
		}),
		plugin.addCommand({
			id: "sort-tabs-title-z-to-a",
			name: `Sort tabs: ${sortStrategyOptions.titleZToA}`,
			callback: () => setSortStrategy(sortStrategies.titleZToA),
		}),
		plugin.addCommand({
			id: "sort-tabs-pinned-at-top",
			name: `Sort tabs: ${sortStrategyOptions.pinnedAtTop}`,
			callback: () => setSortStrategy(sortStrategies.pinnedAtTop),
		}),
		plugin.addCommand({
			id: "sort-tabs-pinned-at-bottom",
			name: `Sort tabs: ${sortStrategyOptions.pinnedAtBottom}`,
			callback: () => setSortStrategy(sortStrategies.pinnedAtBottom),
		}),
		plugin.addCommand({
			id: "sort-tabs-recent-on-top",
			name: `Sort tabs: ${sortStrategyOptions.recentOnTop}`,
			callback: () => setSortStrategy(sortStrategies.recentOnTop),
		}),
		plugin.addCommand({
			id: "sort-tabs-recent-on-bottom",
			name: `Sort tabs: ${sortStrategyOptions.recentOnBottom}`,
			callback: () => setSortStrategy(sortStrategies.recentOnBottom),
		}),
		plugin.addCommand({
			id: "sort-tabs-oldest-on-top",
			name: `Sort tabs: ${sortStrategyOptions.oldestOnTop}`,
			callback: () => setSortStrategy(sortStrategies.oldestOnTop),
		}),
		plugin.addCommand({
			id: "sort-tabs-oldest-on-bottom",
			name: `Sort tabs: ${sortStrategyOptions.oldestOnBottom}`,
			callback: () => setSortStrategy(sortStrategies.oldestOnBottom),
		}),
	];
}
