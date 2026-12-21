# Vertical Tabs v0.19.1

## 🎉 What's New:

- **Improved per-tab zoom**: Per-tab zoom now works for Bases, and every supported tab type gets new zoom buttons. (#258)
- **Optional auto-centering**: A new setting lets you turn off centering a partly hidden tab in the scrollable tab bar. (#256)

## 🐛 Bug Fixes:

- Fixed typing lag caused by tab layout updates (#244, #245). (Credit: @vitovt)
- Fixed stuttering when dragging headings in the Outline (#254, #255). (Credit: @weijyun9008)
- Fixed tabs not moving when switching tabs while sorting by recent use (#253). (Credit: @mdalurse)
- Fixed tab number hints staying on screen after switching away from a window (#250). (Credit: @Mendi23)
- Fixed opening a bookmark group leaving only one tab open when "Auto close ephemeral tabs" is on (#191).
- Fixed "New group" doing nothing when the current tab is an empty new tab (#257).
- Fixed tab deduplication closing the target tab when the same file is open in a linked sidebar view and "Deduplicate sidebar tabs" is on.
- Fixed Feed layout notes showing only the title (edrickleong/obsidian-feed-bases#18).
- Fixed Vertical Tabs actions sitting behind the native mobile controls (#261).
- Fixed Vertical Tabs being draggable into the main editor area.

## ✅ Improvements:

- Tab sorting options are now more intuitive and consistent with Obsidian's defaults.
- The close and rename buttons no longer take up empty space (#260).
- "Auto hide horizontal tabs" now also works when Vertical Tabs is in the right sidebar (#247, #248). (Credit: @caezium)
- When "Auto hide horizontal tabs" is on, Mission Control, the tab list, and the sidebar toggles now move to the view header (#194).
- "Show active tabs only" now keeps pinned horizontal tabs on screen and works with scrollable tabs (#262).
- Improved compatibility with Obsidian's native mobile UI.
- Tab deduplication now covers more file view types.
- Smart Navigation and Tab Deduplication now skip tabs managed by the K-Plex plugin.

---

# Vertical Tabs v0.19.0-beta-20260119

## ✅ Improvements:

- Resolved conflicts with plugins such as Omnisearch.

---

# Vertical Tabs v0.19.0-beta-20251224

## 🎉 What's New:

- **Background Mode support**: Mission Control View and Tab Sorting now fully support Background Mode.
- **Tab sorting commands**: Sort tabs by title (A-Z/Z-A), pinned status, recency, or creation date. For example, you can place pinned tabs at the leftmost position.

## ✅ Improvements:

- **Vertical Tabs now respects your previous session state**: the sidebar no longer automatically opens or focuses when Obsidian starts (#186, #193, #197, #177).
- Enhanced performance and stability across the plugin.
- Improved settings validation and normalization.

---

# Vertical Tabs v0.18.6

## 🐛 Bug Fixes:

- Fixed scrollable tabs in Obsidian 1.14.0+ (#246, #249).
- Fixed an issue where the left sidebar button would disappear on tablets when the first tab group was hidden (#234).

---

# Vertical Tabs v0.18.5

## ✅ Improvements:

- Removed disablePlugin and enablePlugin calls in the reset modal to comply with Obsidian's policy.

---

# Vertical Tabs v0.18.4

## 🎉 What's New:

- Includes all new features and bug fixes up to v0.18.3-beta.
- **Mobile tab groups are back**: You can now create tab groups on mobile again. This brings back the feature that was disabled in Obsidian 1.13.6, while still keeping Obsidian’s normal behavior (#239).
- Introduced an event-based API for icon rendering and menu customization, making it possible to **integrate with third-party plugins** like [Iconic](https://github.com/oxdc/iconic) and [Iconize](https://github.com/oxdc/obsidian-iconize).

## 🐛 Bug Fixes:

- Fixed the issue where the open tab list may not update when Vertical Tabs is hidden (#240).
- Fixed custom group titles being lost after reloading.

## ✅ Improvements:

- Added a warning message if saving tab or group customizations does not work.
- Added new tools for debugging, diagnosing IndexedDB, and resetting plugin settings or customization data.

---

# Vertical Tabs v0.18.3-beta-20251219

## 🐛 Bug Fixes:

- Fixed issue where settings were not being saved properly.
- Resolved drag-and-drop behavior issues for tab groups.

## ✅ Improvements:

- Cleaned up obsolete settings and dependencies.
- Improved drag-and-drop visual feedback for tree items.
- Polished workspace customization and Mission Control View styling.
- Updated warning banners to match Obsidian's new design language.

---

# Vertical Tabs v0.18.2-beta-20251216

## ✅ Improvements:

- Added filtering and sorting capabilities to the icon selector.
- Migrated from `PersistenceManager` to `LocalStorageService`, simplifying the codebase and improving data persistence reliability.

## 🐛 Bug Fixes:

- Fixed tab group order and sorting preferences not persisting after restart.

---

# Vertical Tabs v0.18.1-beta-20251214

## ✅ Improvements:

- Improved Icon Selection Modal with better search functionality and sorting algorithms.
- Refined Mission Control View styling with custom color support.
- Added full compatibility with Obsidian v1.11.0+ design updates.

---

# Vertical Tabs v0.18.0-beta-20251214

## 🎉 What's New:

- **Tab and group customization**: Personalize your workspace by customizing tabs and groups with custom titles, icons, and colors.

## ✅ Improvements:

- Refactored and improved cache stores for better performance and maintainability.

---

# Vertical Tabs v0.17.7

## 🐛 Bug Fixes:

- Fixed incorrect tab activation when navigating with "Deduplicate tabs" enabled (#231).

## ✅ Improvements:

- Migrated device-local settings to use Obsidian's local storage API.
- Updated the minimum required Obsidian version to 1.8.7.

---

# Vertical Tabs v0.17.6

## 🎉 What's New:

- **Tab closing behavior**: New setting to choose which tab becomes active after closing the current tab: left, right, or most recently active (#228).

## 🐛 Bug Fixes:

- Fixed unexpected closure of mobile side panels when tab deduplication is enabled (#146).
- Fixed accidental tab openings while scrolling through the tab list on mobile (#222).
- Fixed incorrect tab activation when tapping on mobile tabs (#227).
- Fixed duplicate support sections in the settings tab.

---

# Vertical Tabs v0.17.5

## 🎉 What's New:

- Includes all new features and bug fixes up to v0.17.4-beta.
- Adapted to Obsidian’s new searchable settings API (requires Obsidian v1.13+).

## ✅ Improvements:

- **Performance improvements**: Faster tab switching, smarter caching, and reduced UI re-renders.
- Readded some debugging tools.
- Updated the minimum required Obsidian version to 1.7.2.

---

# Vertical Tabs v0.17.4-beta-20251211

## ✅ Improvements:

- Updated styles to support Obsidian 1.11.0.
- Updated dependencies.

---

# Vertical Tabs v0.17.3-beta-20251206

## 🎉 What's New:

- **Added an option for "new tab" button**: The "new tab" button can now appear at the end of each tab group (#179).

## 🐛 Bug Fixes:

- Resolved issue where enabling Scrollable Tabs made Stacked Tabs wider than expected (#192).
- **Fixed Hover Editor compatibility**: Resolved issue where the editor pane would disappear when hovering over certain notes (#187).
- Fixed issue where tabs would stay stacked on group view change.
- Fixed crash when accessing parentSplit while activeLeaf.parent is detached.

## ✅ Improvements:

- Improved visibility of hidden groups by making them appear fainter, making the eye icon more intuitive (#183).

---

# Vertical Tabs v0.17.2-beta-20251125

## 🎉 What's New:

- **New commands**: Added "Bookmark current group" and "Bookmark and close current group" commands (#190).

## 🐛 Bug Fixes:

- Fixed block embed jumping failure when "Deduplicate tabs" or "Always open in new tab" is enabled (#188).
- Fixed scrollable tabs changing width on hover (#189).

---

# Vertical Tabs v0.17.1-beta-20251101

## ✅ Improvements:

- Disable update check toggle (beta builds are already fully offline).

---

# Vertical Tabs v0.17.0-beta-20251016

## 🎉 What's New:

- **Scrollable Tabs**: Introducing a new, intuitive way to interact with horizontal tabs.
- **Mission Control View, redesigned**: The Mission Control View has been completely redesigned with full feature support and can now be activated with a single click.
- **Multi-selection in vertical tabs**: You can now select multiple tabs simultaneously using Ctrl/Cmd+click for individual selection or Shift+click for range selection (#32).
- **Device-specific disable option**: Added a new setting that allows you to disable Vertical Tabs on specific devices (#177).
- **Mobile workspace split support**: Workspace split view is now available on mobile devices, automatically adjusting to horizontal or vertical splits based on screen orientation.
- **New option: auto-hide horizontal tabs** when the sidebar is open.
- **New menu options**: Added convenient options to open files or move tabs to specific tab groups directly from the context menu.
- **Support for tab deduplication for Bases.**
- **Experimental support for a new, more efficient tab deduplication implementation.**

## 🐛 Bug Fixes:

- Improved tab sorting and organization algorithms.
- Enhanced mobile compatibility with improved touch interactions and responsiveness.
- Addressed various edge cases in tab selection and navigation behavior.
- Resolved infinite loop issue that occurred when patching default commands.
- Cleaned up mobile interface by hiding unavailable debugging tools.

## ✅ Improvements:

- Built-in security feature for beta build integrity verification.
- Optimized performance and user experience for keyboard navigation workflows.
- Improved compatibility with community themes.
- Improved integration with the built-in Search plugin when tab deduplication is enabled.

---

# Vertical Tabs v0.16.10

## 🐛 Bug Fixes:

- Fixed an issue where Vertical Tabs would fail to load on mobile devices (#214).

---

# Vertical Tabs v0.16.9

## ✅ Improvements:

- Updated dependencies to their latest versions.
- Removed debugging tools from the settings tab to comply with Obsidian's new policy.

---

# Vertical Tabs v0.16.8

## 🐛 Bug Fixes:

- Reverted the changes that broke the "Always open in a new tab" setting (#213).

---

# Vertical Tabs v0.16.7

## 🎉 What's New:

- Double-click the resize handle to evenly distribute sibling groups' dimensions (#204).
- Added a setting to control where new tab buttons appear (#200).
- Added an option to disable the Mission Control toggle button.

## ✅ Improvements:

- Automatically eliminate redundant "New Tab" placeholders when "Always open in new tab" is enabled.
- Resolved incompatibility issues with Full Calendar Remastered.
- Auto-hide horizontal tabs: Horizontal tabs are now hidden only when Vertical Tabs is active and visible (#206).
- Updated dependencies to the latest versions.

## 🐛 Bug Fixes:

- Fixed CSS selector issues affecting the display of hidden groups.
- Improved workspace leaf handling to respect the "Always open in new tab" setting.

---

# Vertical Tabs v0.16.6

## 🎉 What's New:

- **New commands** to bookmark the current tab group (#190).
- **New option** to display the new tab button at the bottom of each group (#179).

## ✅ Improvements:

- Added support for Obsidian v1.11.0+ design updates.
- **Automatic sidebar collapse:** The sidebar now automatically collapses on mobile devices and respects the collapsed state on tablet/desktop (#186 #193 #177).
- **Visual feedback:** Hidden groups now display with reduced opacity for clearer visual distinction (#183).
- Improved compatibility with Hover Editor and Excalidraw plugins (#187).

## 🐛 Bug Fixes:

- Resolved issue where accessing `parentSplit` would fail when `activeLeaf.parent` is detached.
- Fixed tabs remaining incorrectly stacked when switching group view modes.
- Corrected "Scrollable Tabs" styling inconsistencies (#189, #192).
- Fixed installation ID redaction.

---

# Vertical Tabs v0.16.5

## 🎉 What's New:

- **Scrollable Tabs** and **Mission Control Toggle** are now available for everyone.
- **Device-specific disable option:** Added a new setting that allows you to disable Vertical Tabs on specific devices (#177).
- **New option: auto-hide horizontal tabs** when the sidebar is open.

## ✅ Improvements:

- Added an option to disable automatic update checks in settings (#184).
- Support tab deduplication for Bases.
- Improved compatibility with community themes.

## 🐛 Bug Fixes:

- Enhanced mobile compatibility with improved touch interactions and responsiveness.
- Cleaned up mobile interface by hiding unavailable debugging tools.

---

# Vertical Tabs v0.16.4

## 🐛 Bug Fixes:

- **Auto-unhide last remaining group**: Automatically shows the final hidden group when all others are closed (#175).
- **Fixed folded groups visibility**: Resolved issue where folded groups would disappear from view (#176).

## ✅ Improvements:

- Improved settings tab and debugging tools.

---

# Vertical Tabs v0.16.3

## 🎉 What's New:

- **Copy as Wikilinks**: New context menu options to copy individual tabs and entire tab groups as wikilinks `[[note]]` or embed links `![[note]]` (#135).

## 🐛 Bug Fixes:

- Fixed window dragging issue when the upper group is hidden. Users can now properly drag the Obsidian window by the tab container area (#174).
- Resolved tab list refresh problems in Obsidian 1.9+.
- Fixed issue where tabs could not be dragged to the end of tab groups.

## ✅ Improvements:

- Added debugging tools to the settings tab to assist with troubleshooting.
- Code structure improvements and cleanup.

---

# Vertical Tabs v0.16.2

## 🎉 What's New:

- **Improved UI & UX**: The old "new tab" button has been replaced with a plus icon in the group toolbar. Creating new tabs no longer causes annoying content shifts (Credit: @DovieW) (#173).

## 🐛 Bug Fixes:

- Resolved a critical issue where folded groups would become invisible in the UI.
- Performance improvements.

---

# Vertical Tabs v0.16.1

## 🎉 What's New:

- **Power Drag**: Press the Alt/Option key (don't hold it; release immediately!) to enable advanced drag operations on tabs. Drag the tab title to rearrange the workspace layout. Drag the tab handle to insert file links directly into the editor or move the open file to another folder. Visually activated with a grip icon after the Alt key is pressed.
- **Sort Tabs by Creation Date**: Added new sorting options to organize tabs by file creation time, with oldest-first and newest-first options available (#165).

## 🐛 Bug Fixes:

- Fixed "Reveal current file in file navigation" and "Files: show file explorer" commands not moving focus to the sidebar (#164)
- Resolved conflict with Excalidraw Plugin where canvas content wasn't displaying properly when inserted into drawings (#166)
- Corrected navigation button functionality issues (#171)
- Fixed tab deduplication edge cases (#172, #163)

## ✅ Improvements:

- Updated build tools and development dependencies (security fix)
- Code structure cleanup for better maintainability

---

# Vertical Tabs v0.16.0

## 🎉 What's New:

- **Webview Icons**: Website favicons now appear on webview tabs, enhancing visual recognition when browsing the web within Obsidian. (Credit: @AlanJs26)
- **Enhanced Mission Control View**: Added customization options for zoom factor and pointer interactions, featuring a new responsive layout that adapts elegantly to various screen sizes. (Credit: @PandaNocturne)

## 🐛 Bug Fixes:

- Corrected ephemeral tab history handling issues (#160)
- Eliminated conflicts between Enhanced Keyboard Tab Switcher and built-in hotkeys (#138)
- Properly disabled per-tab zooming commands when the feature is turned off (#144)
- Resolved the issue where Vertical Tabs icon would disappear after restarting Obsidian (#158)

---

# Vertical Tabs v0.15.2

## 🎉 What's New:

This update introduces a new data persistence layer, addressing issues for users with multiple vaults. During the graceful data migration period, Vertical Tabs remains compatible if you downgrade from v0.15.2 to v0.15.1 or earlier.

---

# Vertical Tabs v0.15.1

## 🎉 What's New:

- **New Icon**: Fresh new look for Vertical Tabs!
- **Improved Algorithm**: Refined "Notebook" and "Explorer" navigation strategies.
- **Enhanced Keyboard Tab Switching**: Tab numbers now appear in horizontal tabs.
- **Smoother Experience**: "Open Vertical Tabs" command no longer triggers animation.

---

# Vertical Tabs v0.15.0

## 🎉 What's New: Group View & Linked Folder

Introducing **Group View**, a powerful new way to organize and navigate your tabs with three distinct modes:

- **Continuous View:** Scroll seamlessly across multiple tabs as if they were sections of a single long note.
- **Column View:** Arrange tabs side by side with horizontal scrolling for easy comparison.
- **Mission Control View:** Get an overview of all tabs in a group and quickly locate the note you need. *(Double-click or press ESC to exit.)*

With **Linked Folder**, you can instantly open a folder as a tab group—recursively or not. This is especially useful when combined with **Continuous View**. For example, open your **Daily Notes** folder as a group and edit multiple notes in a continuous scroll. Customize the number of notes loaded at a time and their loading order to suit your workflow.


## ✅ Improvements:

- **Smarter Tab Deduplication:** Vertical Tabs now estimates tab creation time, significantly improving deduplication accuracy.

- **Better Internal Link Navigation:** When clicking internal links, navigation now jumps directly to specific sections or headings after tab deduplication.

- **More Precise Deduplication Scope:** Now limited to notes, canvases, PDFs, images, and videos, preventing conflicts with other plugins.
- **Customizing Zen Mode:** Added an option that allows users to decide whether to automatically enable "Show active tabs only" when turning on "Zen Mode."
- **Hover Editor Compatibility:** Hover Editor tabs are now hidden to ensure full compatibility.
- **Smart Composer Compatibility:** Vertical Tabs now works seamlessly with Smart Composer.

## 🐛 Bug Fixes:

- Fixed the "missing field" error in the Dev Console when using the "IDE mode".
- Prevented pinned tabs from being deduplicated.
- Resolved an issue where toggling "Zen Mode" would override the "Show active tabs only" setting.
- Fixed a bug where the "Column View Tab Width" setting was not preserved after restarting Obsidian.
