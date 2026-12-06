/**
 * Dashboard data state: four parallel route reads, a silent one-minute
 * refresh, a retry after any failure, and manual forced refreshes.
 */
import { useCallback, useEffect, useRef, useState } from "../react.js";
import {
  ACTIVITY_PATH,
  CONTRIBUTORS_PATH,
  REFRESH_MS,
  RELEASES_PATH,
  RETRY_MS,
  SNAPSHOT_PATH,
} from "../config.js";
import { getJson, messageOf } from "../data/api.js";

export function useDashboard() {
  const [snapshot, setSnapshot] = useState({ status: "loading" });
  const [contributors, setContributors] = useState({ status: "loading" });
  const [releases, setReleases] = useState({ status: "loading" });
  const [activity, setActivity] = useState({ status: "loading" });
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const abort = useRef(null);

  const load = useCallback(async (force) => {
    if (abort.current !== null) abort.current.abort();
    const controller = new AbortController();
    abort.current = controller;
    if (force) setBusy(true);

    const snapshotTask = getJson(SNAPSHOT_PATH, force, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setSnapshot({ status: "ready", data });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setSnapshot((previous) => ({
          status: "error",
          data: previous.data,
          error: messageOf(error),
        }));
        setAttempt((value) => value + 1);
      });

    const contributorsTask = getJson(CONTRIBUTORS_PATH, force, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setContributors({ status: "ready", data });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setContributors((previous) => ({
          status: "error",
          data: previous.data,
          error: messageOf(error),
        }));
        setAttempt((value) => value + 1);
      });

    const releasesTask = getJson(RELEASES_PATH, force, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setReleases({ status: "ready", data });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setReleases((previous) => ({
          status: "error",
          data: previous.data,
          error: messageOf(error),
        }));
        setAttempt((value) => value + 1);
      });

    const activityTask = getJson(ACTIVITY_PATH, force, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setActivity({ status: "ready", data });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setActivity((previous) => ({
          status: "error",
          data: previous.data,
          error: messageOf(error),
        }));
        setAttempt((value) => value + 1);
      });

    await Promise.allSettled([
      snapshotTask,
      contributorsTask,
      releasesTask,
      activityTask,
    ]);
    if (!controller.signal.aborted) setBusy(false);
  }, []);

  useEffect(() => {
    load(false);
    const timer = window.setInterval(() => load(false), REFRESH_MS);
    return () => {
      window.clearInterval(timer);
      if (abort.current !== null) abort.current.abort();
    };
  }, [load]);

  const failed =
    snapshot.status === "error" ||
    contributors.status === "error" ||
    releases.status === "error" ||
    activity.status === "error";
  useEffect(() => {
    if (!failed) return;
    const timer = window.setTimeout(() => load(false), RETRY_MS);
    return () => window.clearTimeout(timer);
  }, [failed, attempt, load]);

  return { snapshot, contributors, releases, activity, busy, refresh: load };
}
