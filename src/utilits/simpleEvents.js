// Must match config/simpleEvents.js in the backend.
const SIMPLE_EVENT_IDS = ["6b3489917dd05303b31fba0b"];

export const isSimpleEvent = (id) => SIMPLE_EVENT_IDS.includes(String(id || ""));
