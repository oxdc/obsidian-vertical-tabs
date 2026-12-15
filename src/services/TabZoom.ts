import { App, ItemView, View } from "obsidian";

export const ZOOM_STEP = 0.1;
export const ZOOM_FACTOR_TOLERANCE = 0.01;
export const MIN_ZOOM = 0.5;
export const MAX_ZOOM = 3;

const clamp = (value: number, min: number, max: number) =>
	Math.min(Math.max(value, min), max);

export function getZoomFactor(view: View): number {
	const zoom = view.getEphemeralState().zoom;
	if (typeof zoom === "number") return zoom;
	return 1;
}

export function setZoomFactor(view: View, zoomFactor: number) {
	if (zoomFactor <= 0) return;
	const eState = view.getEphemeralState();
	view.setEphemeralState({
		...eState,
		zoom: clamp(zoomFactor, MIN_ZOOM, MAX_ZOOM),
	});
}

export function zoomIn(view: View) {
	const zoom = getZoomFactor(view) + ZOOM_STEP;
	setZoomFactor(view, zoom);
}

export function zoomOut(view: View) {
	const zoom = getZoomFactor(view) - ZOOM_STEP;
	setZoomFactor(view, zoom);
}

export function resetZoom(view: View) {
	setZoomFactor(view, 1);
}

const ZOOMABLE_VIEW_TYPES = ["markdown", "release-notes", "bases"];
const ZOOM_ACTION_CLASS = "vt-zoom-action";

// prettier-ignore
function addZoomActions(view: ItemView) {
	if (view.containerEl.querySelector(`.${ZOOM_ACTION_CLASS}`)) return;
	view.addAction("zoom-out", "Zoom out", () => zoomOut(view)).addClass(ZOOM_ACTION_CLASS);
	view.addAction("zoom-in", "Zoom in", () => zoomIn(view)).addClass(ZOOM_ACTION_CLASS);
}

// prettier-ignore
function removeZoomActions(view: ItemView) {
	view.containerEl.querySelectorAll(`.${ZOOM_ACTION_CLASS}`).forEach((el) => el.remove());
}

// prettier-ignore
export function refreshZoomActions(app: App, enabled: boolean) {
	app.workspace.iterateAllLeaves((leaf) => {
		if (!(leaf.view instanceof ItemView)) return;
		if (enabled && ZOOMABLE_VIEW_TYPES.includes(leaf.view.getViewType())) addZoomActions(leaf.view);
		else removeZoomActions(leaf.view);
	});
}
