import {
	FileView,
	ItemView,
	MarkdownView,
	OpenViewState,
	Platform,
	Plugin,
	TFile,
	View,
	Workspace,
	WorkspaceLeaf,
	WorkspaceParent,
	addIcon,
	requireApiVersion,
} from "obsidian";
import {
	VerticalTabsView,
	VERTICAL_TABS_VIEW,
} from "src/views/VerticalTabsView";
import {
	DEFAULT_SETTINGS,
	Settings,
	validateAndNormalizeSettings,
} from "./models/PluginSettings";
import { around } from "monkey-around";
import {
	ZOOM_FACTOR_TOLERANCE,
	refreshZoomActions,
} from "./services/TabZoom";
import { hydrateViewState, useViewState } from "./models/ViewState";
import { hydrateTabCacheStore } from "./stores/TabCacheStore";
import { ObsidianVerticalTabsSettingTab } from "./views/SettingTab";
import { loadDisableOnThisDevice, useSettings } from "./models/PluginContext";
import {
	patchQuickSwitcher,
	initEphemeralTabs,
} from "./services/EphemeralTabs";
import { linkTasksStore } from "./stores/LinkTaskStore";
import { parseLink } from "./services/ParseLink";
import {
	SAFE_DETACH_TIMEOUT,
	activateRecentTabAcrossGroups,
	safeDetach,
	TabClosingBehavior,
} from "./services/CloseTabs";
import { REFRESH_TIMEOUT_LONG } from "./constants/Timeouts";
import { VERTICAL_TABS_ICON } from "./icon";
import { getOpenFileOfLeaf } from "./services/GetTabs";
import { EXCLUDE_LIST } from "./services/DeduplicateTab";
import { managedLeafStore } from "./stores/ManagedLeafStore";
import { isHoverEditorEnabled } from "./services/HoverEditorTabs";
import { removeAllTabControlButtons } from "./services/TabControlButtons";
import {
	refreshExtraHeaderButtons,
	removeAllExtraHeaderButtons,
} from "./services/ExtraHeaderButtons";
import { ViewEphemeralState } from "obsidian-typings";
import { applyTabTitle } from "./services/Customization";
import { localStorageService } from "./stores/LocalStorageService";
import { metadataService } from "./stores/TabMetadataService";
import {
	disableUniversalCanSplit,
	enableUniversalCanSplit,
	patchPlatformCanSplit,
} from "./services/PlatformCanSplit";
import { registerCommands } from "./commands";
import { registerEvents } from "./events";
import { moveSelfToNewGroupAndHide } from "src/services/MoveTab";
import { autoRefresh } from "src/services/Refresh";
import { eventBindingService } from "./stores/EventBindingService";
import { DragDetectionService } from "./services/DragDetection";
import { refreshSelfVisibilityLabels } from "./services/HorizontalTabVisibility";

export default class ObsidianVerticalTabs extends Plugin {
	settings: Settings = DEFAULT_SETTINGS;
	dragDetectionService: DragDetectionService | null = null;
	private tabClick?: { target: string; active: string };

	get closeAcrossGroups() {
		return this.settings.tabClosingBehavior === TabClosingBehavior.ActiveRecentAcrossGroups;
	}

	async onload() {
		this.register(patchPlatformCanSplit());
		enableUniversalCanSplit();
		addIcon("vertical-tabs", VERTICAL_TABS_ICON);
		await this.loadSettings();
		metadataService.setApp(this.app);
		await this.setupLocalStorageService();
		const disableOnThisDevice = loadDisableOnThisDevice();
		if (disableOnThisDevice) {
			disableUniversalCanSplit();
			void useSettings.getState().loadSettings(this);
			this.addSettingTab(
				new ObsidianVerticalTabsSettingTab(this.app, this)
			);
			return;
		}
		this.registerView(
			VERTICAL_TABS_VIEW,
			(leaf) => new VerticalTabsView(leaf, this)
		);
		this.registerHoverLinkSource("vertical-tabs", {
			defaultMod: true,
			display: "Vertical Tabs",
		});
		registerEvents(this);
		// Capture before Obsidian activates the sidebar, including for the Close menu item.
		this.registerDomEvent(
			activeDocument,
			"pointerdown",
			(event) => this.handleTabPointerDown(event),
			true
		);
		registerCommands(this);
		await this.updateViewStates();
		await this.patchViews();
		this.addSettingTab(new ObsidianVerticalTabsSettingTab(this.app, this));
		await this.initialize();
		this.app.workspace.onLayoutReady(() => {
			disableUniversalCanSplit();
			void this.openVerticalTabs();
			window.setTimeout(() => {
				useViewState.getState().refreshToggleButtons(this.app);
			}, REFRESH_TIMEOUT_LONG);
		});
	}

	private handleTabPointerDown(event: PointerEvent) {
		if (!this.closeAcrossGroups) return;
		const el = event.target;
		if (!(el instanceof Element) || el.closest(".vt-menu")) return;
		this.tabClick = undefined;
		const row = el.closest(".vt-tab-container");
		const close = el.closest(
			".mod-root .workspace-tab-header-inner-close-button"
		);
		if (!row && !close) return;
		const workspace = this.app.workspace;
		const active = workspace.getActiveViewOfType(View)?.leaf;
		if (active?.getRoot() !== workspace.rootSplit) return;
		if (row) {
			const target = row.querySelector<HTMLElement>("[data-id]")?.dataset.id;
			if (target) this.tabClick = { target, active: active.id };
		} else if (
			event.pointerType === "mouse" &&
			event.button === 0 &&
			active.tabHeaderEl &&
			!active.tabHeaderEl.contains(el) &&
			active.view.containerEl.contains(activeDocument.activeElement)
		) {
			// Keep the editor focused without canceling the native close click.
			event.preventDefault();
		}
	}

	restoreActiveTabBeforeClose(closing: WorkspaceLeaf) {
		const workspace = this.app.workspace;
		const click = this.tabClick;
		this.tabClick = undefined;
		if (!this.closeAcrossGroups || click?.target !== closing.id) return;
		try {
			if (!workspace.getActiveViewOfType(VerticalTabsView)) return;
			const active = workspace.getLeafById(click.active);
			if (active?.getRoot() !== workspace.rootSplit) return;
			if (active !== useViewState.getState().latestActiveLeaf) return;
			// A background close should leave the original editor ready for input.
			workspace.setActiveLeaf(active, { focus: active !== closing });
		} catch {
			// Losing the previous view must not prevent the close.
		}
	}

	async initialize() {
		const { modifyViewCueCallback } = useViewState.getState();
		const settings = await useSettings.getState().loadSettings(this);
		if (settings.ephemeralTabs) initEphemeralTabs(this.app);
		if (settings.enhancedKeyboardTabSwitch) modifyViewCueCallback(this.app);
		if (settings.backgroundMode) void moveSelfToNewGroupAndHide(this.app);
		this.dragDetectionService = new DragDetectionService(this.app, this);
		this.dragDetectionService.initialize();
		autoRefresh(this);
	}

	async setupLocalStorageService() {
		localStorageService.init(this.app);
		hydrateViewState();
		hydrateTabCacheStore();
	}

	async openVerticalTabs() {
		try {
			const leaf: WorkspaceLeaf | null =
				this.app.workspace.getLeavesOfType(VERTICAL_TABS_VIEW)[0] ??
				this.app.workspace.getLeftLeaf(false);
			if (!leaf) return;
			void leaf.setViewState({ type: VERTICAL_TABS_VIEW, active: false });
			if (requireApiVersion("1.7.2")) await leaf.loadIfDeferred();
		} catch {
			// do nothing
		}
	}

	onunload() {
		if (this.settings.enhancedKeyboardTabSwitch) {
			useViewState.getState().resetViewCueCallback(this.app);
		}
		removeAllTabControlButtons(this.app);
		removeAllExtraHeaderButtons(this.app);
		refreshZoomActions(this.app, false);
		if (this.dragDetectionService) {
			this.dragDetectionService.cleanup();
			this.dragDetectionService = null;
		}
		eventBindingService.unbindAll();
	}

	async loadSettings() {
		this.settings = validateAndNormalizeSettings(await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}

	toggle(classes: string | string[], value: boolean) {
		this.app.workspace.containerEl.doc.body.toggleClass(classes, value);
	}

	async updateViewStates() {
		this.toggle("vt-hide-sidebars", this.settings.hideSidebars);
		this.toggle("vt-show-active-tabs", this.settings.showActiveTabs);
		this.toggle("vt-scrollable-tabs", this.settings.scrollableTabs);
		this.toggle(
			"vt-auto-hide-horizontal-tabs",
			this.settings.autoHideHorizontalTabs
		);
		this.toggle("vt-exclude-self", this.settings.sidebarExcludeSelf);
		this.toggle("vt-trim-tab-names", this.settings.trimTabNames);
		this.toggle("vt-show-more-buttons", this.settings.showMoreButtons);
		this.toggle("vt-use-tab-editing", this.settings.useTabEditing);
		this.toggle("vt-zen-mode", this.settings.zenMode);
		this.toggle("vt-auto-hide-tabs", this.settings.showActiveTabsInZenMode);
		this.toggle("vt-enable-tab-zoom", this.settings.enableTabZoom);
		this.toggle("vt-ephemeral-tabs", this.settings.ephemeralTabs);
		this.toggle("vt-background-mode", this.settings.backgroundMode);
		this.toggle(
			"vt-mission-control-view-disable-pointer",
			this.settings.disablePointerInMissionControlView
		);
		this.toggle("vt-prefer-new-tab", this.settings.alwaysOpenInNewTab);
		this.toggle(
			"vt-allow-workspace-split",
			this.settings.allowWorkspaceSplitOnPhone
		);

		refreshExtraHeaderButtons(this.app, this);
		refreshZoomActions(this.app, this.settings.enableTabZoom);
		refreshSelfVisibilityLabels(this.app, this.settings.autoHideHorizontalTabs);

		// Limit visible groups to 2 when allowWorkspaceSplitOnPhone is enabled on mobile
		if (Platform.isMobile && this.settings.allowWorkspaceSplitOnPhone) {
			window.setTimeout(() =>
				useViewState.getState().limitVisibleGroupsOnPhone(this.app)
			);
		}
	}

	async patchViews() {
		const applyZoom = (view: View, zoom: number) => {
			if (!this.settings.enableTabZoom) {
				return;
			}
			if (zoom <= 0) return;
			const isNonUnitaryZoom = Math.abs(zoom - 1) > ZOOM_FACTOR_TOLERANCE;
			if (isNonUnitaryZoom) {
				view.containerEl.setCssProps({
					"--vt-tab-zoom-factor": zoom.toString(),
				});
			} else {
				view.containerEl.setCssProps({
					"--vt-tab-zoom-factor": "",
				});
			}
			view.leaf.containerEl?.toggleClass(
				"vt-apply-tab-zoom",
				isNonUnitaryZoom
			);
		};

		this.register(
			around(ItemView.prototype, {
				setEphemeralState(old) {
					return function (
						this: ItemView & { zoom?: number },
						eState: ViewEphemeralState
					) {
						const newState = { zoom: this.zoom ?? 1, ...eState };
						old.call(this, newState);
						this.zoom = newState.zoom;
						applyZoom(this, this.zoom);
					};
				},
				getEphemeralState(old) {
					return function (this: ItemView & { zoom?: number }) {
						const eState = old.call(this);
						this.zoom = this.zoom ?? 1;
						applyZoom(this, this.zoom);
						return { zoom: this.zoom, ...eState };
					};
				},
				onload(old) {
					return function (this: ItemView & { zoom?: number }) {
						old.call(this);
						applyZoom(this, this.zoom ?? 1);
					};
				},
			})
		);

		const modifyCanNavigate = (
			target: WorkspaceLeaf,
			fallback: () => boolean
		): boolean => {
			if (this.settings.alwaysOpenInNewTab) {
				return false;
			} else if (
				this.settings.ephemeralTabs ||
				this.settings.smartNavigation
			) {
				const ephemeralTabsecision =
					target.isEphemeral === undefined || target.isEphemeral
						? fallback()
						: false;
				const smartNavigationDecision = useViewState
					.getState()
					.executeSmartNavigation(this.app, target, fallback);
				return ephemeralTabsecision && smartNavigationDecision;
			} else {
				return fallback();
			}
		};

		const modifyOpenFile = async (
			target: WorkspaceLeaf,
			file: TFile,
			openState: OpenViewState,
			fallback: (
				target: WorkspaceLeaf,
				file: TFile,
				openState?: OpenViewState
			) => Promise<void>
		) => {
			const {
				deduplicateTabs,
				deduplicateSameGroupTabs,
				deduplicateSidebarTabs,
				deduplicatePopupTabs,
			} = this.settings;
			const { isManagedLeaf } = managedLeafStore.getState().actions;
			if (!deduplicateTabs || isManagedLeaf(this.app, target))
				return fallback(target, file, openState);
			let found = false;
			const callback = (leaf: WorkspaceLeaf) => {
				if (leaf.id === target.id || found) return;
				// prettier-ignore
				if (isManagedLeaf(this.app, leaf)) return;
				// prettier-ignore
				if (!deduplicateSidebarTabs && (leaf.getRoot() === this.app.workspace.leftSplit || leaf.getRoot() === this.app.workspace.rightSplit)) return;
				// prettier-ignore
				if (!deduplicatePopupTabs && leaf.getRoot() === this.app.workspace.floatingSplit) return;
				// prettier-ignore
				if (deduplicateSameGroupTabs && leaf.parent.id !== target.parent.id) return;
				if (EXCLUDE_LIST.has(leaf.view.getViewType())) return;
				const leafFile = getOpenFileOfLeaf(this.app, leaf);
				if (leafFile && leafFile.path === file.path) {
					found = true;
					void fallback(leaf, file, openState);
					this.app.workspace.setActiveLeaf(leaf, { focus: false });
					// prettier-ignore
					if (target.view.getViewType() === "empty" || target.canNavigate()) safeDetach(target);
				}
			};
			this.app.workspace.iterateAllLeaves(callback);
			if (!found) return fallback(target, file, openState);
		};

		const modifyDetach = (target: WorkspaceLeaf) => {
			const parent = target.parent;
			if (!parent?.children) return;
			const targetIndex = parent.children.indexOf(target);
			const count = parent.children.length;
			// Only apply when closing the selected tab. Programmatic detaches
			// (dedup, ephemeral cleanup, etc.) must not override selection. (#231)
			if (targetIndex < 0 || parent.currentTab !== targetIndex) return;
			if (this.closeAcrossGroups) {
				try {
					activateRecentTabAcrossGroups(
						this.app,
						target,
						useViewState.getState().hiddenGroups
					);
				} catch {
					// Let Obsidian handle the close if a view can't be inspected or focused.
				}
				return;
			}
			if (count <= 1) return;
			switch (this.settings.tabClosingBehavior) {
				case TabClosingBehavior.ActiveLeft:
					parent.selectTabIndex(Math.max(0, targetIndex - 1));
					break;
				case TabClosingBehavior.ActiveRight: {
					const rightTabIndex = targetIndex + 1;
					const leftTabIndex = targetIndex - 1;
					parent.selectTabIndex(
						rightTabIndex < count
							? rightTabIndex
							: Math.max(0, leftTabIndex)
					);
					break;
				}
				case TabClosingBehavior.ActiveRecent: {
					let recentTabIndex = Math.max(0, targetIndex - 1);
					let recentActiveTime = -1;
					parent.children.forEach((leaf, index) => {
						if (leaf === target) return;
						const activeTime = leaf.activeTime ?? 0;
						if (activeTime > recentActiveTime) {
							recentTabIndex = index;
							recentActiveTime = activeTime;
						}
					});
					parent.selectTabIndex(recentTabIndex);
					break;
				}
			}
		};

		this.register(
			around(WorkspaceLeaf.prototype, {
				canNavigate(old) {
					return function (this: WorkspaceLeaf) {
						return modifyCanNavigate(this, () => old.call(this));
					};
				},
				setParent(old) {
					return function (
						this: WorkspaceLeaf,
						parent: WorkspaceParent
					) {
						// If guessedCreationTime is not set, we assume the leaf was created now
						if (!this.guessedCreationTime) {
							this.guessedCreationTime = Date.now();
						}
						old.call(this, parent);
					};
				},
				openFile(old) {
					return function (
						this: WorkspaceLeaf,
						file: TFile,
						openState?: OpenViewState
					) {
						const fallback = (
							target: WorkspaceLeaf,
							file: TFile,
							openState?: OpenViewState
						) => old.call(target, file, openState);
						if (isHoverEditorEnabled(this.app)) {
							if (!this.parent?.parentSplit)
								return fallback(this, file, openState);
						}
						if (openState) {
							return modifyOpenFile(
								this,
								file,
								openState,
								fallback
							);
						}
						return fallback(this, file, openState);
					};
				},
				detach(old) {
					return function (this: WorkspaceLeaf) {
						modifyDetach(this);
						return old.call(this);
					};
				},
				updateHeader(old) {
					return function (this: WorkspaceLeaf) {
						const result = old.call(this);
						applyTabTitle(this);
						return result;
					};
				},
			})
		);

		around(Workspace.prototype, {
			openLinkText(old) {
				return async function (
					this: Workspace,
					linkText: string,
					sourcePath: string,
					newLeaf?: boolean,
					openViewState?: OpenViewState
				) {
					const { addOpenLinkTextTask } = linkTasksStore.getActions();
					const { path, subpath } = parseLink(linkText);
					const name = path ? `${path}.md` : sourcePath;
					addOpenLinkTextTask(name, subpath);
					return old.call(
						this,
						linkText,
						sourcePath,
						newLeaf,
						openViewState
					);
				};
			},
		});

		this.register(
			around(FileView.prototype, {
				close(old) {
					return async function (this: FileView) {
						if (this.isDetachingFromVT) {
							window.setTimeout(
								() => void old.call(this),
								SAFE_DETACH_TIMEOUT
							);
						} else {
							return old.call(this);
						}
					};
				},
			})
		);

		this.register(
			around(MarkdownView.prototype, {
				getSyncViewState(old) {
					return function (this: MarkdownView) {
						const syncViewState = old.call(this);
						delete (syncViewState.eState as { zoom?: number }).zoom;
						return syncViewState;
					};
				},
			})
		);

		this.register(patchQuickSwitcher(this.app));
	}
}
