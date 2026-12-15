import { Menu, Platform } from "obsidian";
import { EVENTS } from "src/constants/Events";
import { REFRESH_TIMEOUT_LONG } from "src/constants/Timeouts";
import ObsidianVerticalTabs from "src/main";
import { useSettings } from "src/models/PluginContext";
import { useViewState } from "src/models/ViewState";
import { tabCacheStore } from "src/stores/TabCacheStore";
import { addSortOptionsToMenu } from "./SortTabs";

export const isNativeInterface = () =>
	document.body.hasClass("has-native-chrome");

export function addActionsToMenu(plugin: ObsidianVerticalTabs, menu: Menu) {
	const app = plugin.app;
	const settings = useSettings.getState();
	const {
		setSettings,
		toggleZenMode,
		showActiveTabs,
		hideSidebars,
		zenMode,
		useTabEditing,
		allowWorkspaceSplitOnPhone,
	} = settings;
	const viewState = useViewState.getState();
	const { globalCollapseState, isEditingTabs } = viewState;
	const isSingleGroup =
		tabCacheStore.getActions().hasOnlyOneGroup() && hideSidebars;

	menu.addItem((item) => {
		item.setSection("nav")
			.setIcon("app-window")
			.setTitle("Show active and pinned tabs only")
			.onClick(() => setSettings({ showActiveTabs: !showActiveTabs }))
			.setChecked(showActiveTabs);
	});
	menu.addItem((item) => {
		item.setSection("nav")
			.setIcon("panel-left")
			.setTitle("Hide sidebars")
			.onClick(() => setSettings({ hideSidebars: !hideSidebars }))
			.setChecked(hideSidebars);
	});
	menu.addItem((item) => {
		item.setSection("nav")
			.setIcon("arrow-up-narrow-wide")
			.setTitle("Sort tabs");
		addSortOptionsToMenu(item.setSubmenu());
	});
	menu.addItem((item) => {
		item.setSection("nav")
			.setIcon("focus")
			.setTitle("Zen mode")
			.onClick(() => {
				toggleZenMode();
				viewState.lockFocus(plugin);
				app.workspace.trigger(EVENTS.UPDATE_TOGGLE);
			})
			.setChecked(zenMode);
	});
	menu.addItem((item) => {
		item.setSection("nav")
			.setIcon("crosshair")
			.setTitle("Reveal active tab")
			.onClick(() => {
				viewState.uncollapseActiveGroup(app);
				window.setTimeout(
					() => viewState.scorllToActiveTab(),
					REFRESH_TIMEOUT_LONG
				);
			})
			.setDisabled(isSingleGroup);
	});
	menu.addItem((item) => {
		item.setSection("nav")
			.setIcon(
				globalCollapseState ? "chevrons-up-down" : "chevrons-down-up"
			)
			.setTitle(globalCollapseState ? "Expand all" : "Collapse all")
			.onClick(() =>
				globalCollapseState
					? viewState.setAllExpanded()
					: viewState.setAllCollapsed()
			)
			.setDisabled(isSingleGroup);
	});
	if (Platform.isMobile && useTabEditing) {
		menu.addItem((item) => {
			item.setSection("nav")
				.setIcon("copy-check")
				.setTitle("Edit tabs")
				.onClick(() => {
					viewState.setIsEditingTabs(app, !isEditingTabs);
					const tabsEl = document.body.querySelector(
						".obsidian-vertical-tabs-tab-content .vertical-tabs"
					);
					if (tabsEl instanceof HTMLElement) {
						tabsEl.toggleClass("editing-tabs", !isEditingTabs);
					}
				})
				.setChecked(isEditingTabs);
		});
	}
	if (Platform.isPhone) {
		menu.addItem((item) => {
			item.setSection("nav")
				.setIcon("layout-panel-left")
				.setTitle(
					allowWorkspaceSplitOnPhone
						? "Disable workspace split"
						: "Enable workspace split"
				)
				.onClick(() =>
					setSettings({
						allowWorkspaceSplitOnPhone: !allowWorkspaceSplitOnPhone,
					})
				)
				.setChecked(allowWorkspaceSplitOnPhone);
		});
	}
}
