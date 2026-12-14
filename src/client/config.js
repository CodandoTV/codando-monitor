/** Dictionary namespace, route paths, timers, and page sizes for the panel. */
export const NS = "codando-monitor";
export const SNAPSHOT_PATH = "api/codando-monitor/snapshot";
export const CONTRIBUTORS_PATH = "api/codando-monitor/contributors";
export const RELEASES_PATH = "api/codando-monitor/releases";
export const ACTIVITY_PATH = "api/codando-monitor/activity";
export const REFRESH_MS = 60_000;
export const RETRY_MS = 15_000;
export const GROUP_PAGE = 12;
export const RELEASE_PAGE = 8;
export const PULL_REQUEST_PAGE = 5;
export const RELEASE_PREVIEW_LINES = 2;
export const TOP_CONTRIBUTORS = 5;
/** Most release lines in the WhatsApp digest, and the per-repository ceiling. */
export const MESSAGE_RELEASES = 4;
export const MESSAGE_RELEASES_PER_REPO = 2;
export const MESSAGE_COMMITS = 4;
/** LinkedIn post: how many releases and the per-repository ceiling. */
export const LINKEDIN_RELEASES = 3;
export const LINKEDIN_RELEASES_PER_REPO = 2;
/** Best-effort composer link; LinkedIn may ignore the text parameter. */
export const LINKEDIN_SHARE_URL = "https://www.linkedin.com/feed/?shareActive=true";
