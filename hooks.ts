import { useCallback, useEffect, useRef, useState } from "react";
import { generate } from "./api";
import type { GenResult, Params, Task } from "./types";

/** Runs a generation task and tracks loading / error / result state. */
export function useGenerator<T>(task: Task) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<GenResult<T> | null>(null);
  const variation = useRef(0);

  const run = useCallback(
    async (text: string, params: Params, regenerate = false): Promise<GenResult<T> | null> => {
      setLoading(true);
      setError("");
      if (regenerate) variation.current += 1;
      try {
        const r = await generate<T>(task, text, { ...params, variation: variation.current });
        setResult(r);
        return r;
      } catch (e) {
        setResult(null);
        setError((e as Error).message || "Something went wrong. Please try again.");
        return null;
      } finally {
        setLoading(false);
      }
    },
    [task],
  );

  const reset = useCallback(() => {
    setResult(null);
    setError("");
  }, []);

  return { loading, error, result, run, reset, setResult };
}

export interface Route {
  path: string;
  query: URLSearchParams;
}

function readRoute(): Route {
  const h = window.location.hash.replace(/^#/, "") || "/";
  const [path, q = ""] = h.split("?");
  return { path: path || "/", query: new URLSearchParams(q) };
}

/** Tiny hash router: #/paper, #/tools/mcq, #/terms … no extra library needed. */
export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(readRoute);
  useEffect(() => {
    const on = () => {
      setRoute(readRoute());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}
