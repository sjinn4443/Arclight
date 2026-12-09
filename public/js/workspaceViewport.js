// Keep this query aligned with the workspace rules in dashboard-workspace.css.
// The shorter edge distinguishes touch tablets from phones held in landscape.
export const workspaceViewport = globalThis.matchMedia?.(
  "(min-width: 600px) and (min-height: 600px), (min-width: 600px) and (pointer: fine)",
);
