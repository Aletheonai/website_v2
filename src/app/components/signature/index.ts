/*
 * Signature live visuals (docs/aletheon-design-guide.md, "Signature components"). The APIs are fixed.
 * Colours come from CSS tokens only (signature.css; canvases via readPalette and token()); flat, no gradients.
 */
export { LiveCallMap, type LiveCallMapProps } from './LiveCallMap';
export { CallConsole, type CallConsoleProps, type CallConsoleScenario } from './CallConsole';
export { Waveform, type WaveformProps } from './Waveform';
export { LiveDashboard, type LiveDashboardProps } from './LiveDashboard';
export { CallStory, CALL_STORY_STEPS, type CallStoryProps } from './CallStory';
