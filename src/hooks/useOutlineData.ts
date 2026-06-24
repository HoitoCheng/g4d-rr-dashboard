import { useEffect, useState } from "react";

interface OutlineData {
  type: "FeatureCollection";
  features: {
    type: "Feature";
    properties: Record<string, unknown>;
    geometry: {
      type: string;
      coordinates: number[][][] | number[][][][];
    };
  }[];
}

const EMPTY: OutlineData = { type: "FeatureCollection", features: [] };

export function useOutlineData<T = OutlineData>(): T {
  const [data, setData] = useState<OutlineData>(EMPTY);

  useEffect(() => {
    let cancelled = false;
    import("@/assets/sc_outline.json")
      .then((m) => {
        if (!cancelled) setData(m.default as OutlineData);
      })
      .catch(() => {
        // outline data is optional; silently ignore
      });
    return () => { cancelled = true; };
  }, []);

  return data as unknown as T;
}
