const BASE = (process.env.NEXT_PUBLIC_ASSETS_URL || "/assets").replace(/\/$/, "");

/** Every image and texture URL goes through here, so the whole folder can move to storage at once. */
export const asset = (path: string) => `${BASE}/${path}`;
