import { usePlugin, useSettings } from "src/models/PluginContext";
import { IconButton } from "./IconButton";
import { Menu, Platform } from "obsidian";
import { tabCacheStore } from "src/stores/TabCacheStore";
import {
	sectionDividers,
	sortStrategies,
	sortStrategyOptions,
} from "src/services/SortTabs";
import { useViewState } from "src/models/ViewState";
import { EVENTS } from "src/constants/Events";
import { REFRESH_TIMEOUT_LONG } from "src/constants/Timeouts";

interface NavigationHeaderProps {
	container: HTMLElement | null;
}

export const NavigationHeader = (props: NavigationHeaderProps) => {
	const plugin = usePlugin();
	const app = plugin.app;
	const { hasOnlyOneGroup } = tabCacheStore.getActions();
	const { setSettings } = useSettings();
	const showActiveTabs = useSettings.use.showActiveTabs();
	const hideSidebars = useSettings.use.hideSidebars();
	const zenMode = useSettings.use.zenMode();
	const toggleZenMode = useSettings.use.toggleZenMode();
	const useTabEditing = useSettings.use.useTabEditing();
	const allowWorkspaceSplit = useSettings.use.allowWorkspaceSplitOnPhone();
	const sortStrategy = tabCacheStore((state) => state.sortStrategy);
	const { setSortStrategy } = tabCacheStore.getActions();
	const { lockFocus, setAllCollapsed, setAllExpanded, scorllToActiveTab } =
		useViewState();
	const globalCollapseState = useViewState(
		(state) => state.globalCollapseState
	);
	const { uncollapseActiveGroup, setIsEditingTabs } = useViewState();
	const isSingleGroup = hasOnlyOneGroup() && hideSidebars;
	const isEditingTabs = useViewState((state) => state.isEditingTabs);

	const toggleTabVisibility = () =>
		setSettings({ showActiveTabs: !showActiveTabs });
	const toggleSidebarVisibility = () =>
		setSettings({ hideSidebars: !hideSidebars });

	const toggleZenModeAndLockFocus = () => {
		toggleZenMode();
		lockFocus(plugin);
		const workspace = app.workspace;
		workspace.trigger(EVENTS.UPDATE_TOGGLE);
	};

	const toggleEditingTabs = () => {
		setIsEditingTabs(app, !isEditingTabs);
		props.container?.toggleClass("editing-tabs", !isEditingTabs);
	};

	const revealActiveTab = () => {
		uncollapseActiveGroup(app);
		window.setTimeout(() => {
			scorllToActiveTab();
		}, REFRESH_TIMEOUT_LONG);
	};

	const toggleAllowWorkspaceSplit = () => {
		setSettings({ allowWorkspaceSplitOnPhone: !allowWorkspaceSplit });
	};

	const sortMenu = new Menu();
	Object.entries(sortStrategyOptions).forEach(([key, title]) => {
		const strategy = key === "none" ? null : sortStrategies[key];
		if (sectionDividers.includes(key)) sortMenu.addSeparator();
		sortMenu.addItem((item) => {
			item.setTitle(title)
				.onClick(() => setSortStrategy(strategy))
				.setChecked(sortStrategy === strategy);
		});
	});

	return (
		<div className="nav-header obsidian-vertical-tabs-toolbar">
			<div className="nav-buttons-container">
				<IconButton
					icon="app-window"
					action="toggle-tab"
					tooltip="Show active tabs only"
					onClick={toggleTabVisibility}
					isActive={showActiveTabs}
					isNavAction={true}
				/>
				<IconButton
					icon="panel-left"
					action="toggle-sidebar"
					tooltip="Hide sidebars"
					onClick={toggleSidebarVisibility}
					isActive={hideSidebars}
					isNavAction={true}
				/>
				<IconButton
					icon="arrow-up-narrow-wide"
					action="sort-tabs"
					tooltip="Sort tabs"
					onClick={(e) => sortMenu.showAtMouseEvent(e.nativeEvent)}
					isActive={sortStrategy !== null}
					isNavAction={true}
				/>
				<IconButton
					icon="focus"
					action="zen-mode"
					tooltip="Zen mode"
					onClick={toggleZenModeAndLockFocus}
					isActive={zenMode}
					isNavAction={true}
				/>
				<IconButton
					icon="crosshair"
					action="reveal-tab"
					tooltip="Reveal active tab"
					disabled={isSingleGroup}
					onClick={revealActiveTab}
					isNavAction={true}
				/>
				<IconButton
					icon={
						globalCollapseState
							? "chevrons-up-down"
							: "chevrons-down-up"
					}
					action="global-collapse"
					tooltip={
						globalCollapseState ? "Expand all" : "Collapse all"
					}
					disabled={isSingleGroup}
					onClick={() =>
						globalCollapseState
							? setAllExpanded()
							: setAllCollapsed()
					}
					isNavAction={true}
				/>
				{Platform.isMobile && useTabEditing && (
					<IconButton
						icon="copy-check"
						action="editing-tabs"
						tooltip="Edit tabs"
						onClick={toggleEditingTabs}
						isActive={isEditingTabs}
						isNavAction={true}
					/>
				)}
				{Platform.isPhone && (
					<IconButton
						icon="layout-panel-left"
						action="allow-workspace-split"
						tooltip={
							allowWorkspaceSplit
								? "Disable workspace split"
								: "Enable workspace split"
						}
						onClick={toggleAllowWorkspaceSplit}
						isActive={allowWorkspaceSplit}
						isNavAction={true}
					/>
				)}
			</div>
		</div>
	);
};
