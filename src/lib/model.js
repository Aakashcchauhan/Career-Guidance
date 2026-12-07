"use client";

import { useEffect, useState } from "react";
import { useStored, writeJSON } from "@/lib/store";

// The Gemini model the learner picked. "auto" lets the server choose and
// fall back to another model when one is busy.
const KEY = "cg.model";
const AUTO = "auto";

export function useModel() {
  const model = useStored(KEY, AUTO);
  return [model || AUTO, (next) => writeJSON(KEY, next || AUTO)];
}

let listPromise = null;

function loadModels() {
  if (!listPromise) {
    listPromise = fetch("/api/models")
      .then((r) => r.json())
      .then((d) => (Array.isArray(d.models) ? d.models : []))
      .catch(() => []);
  }
  return listPromise;
}

/** Models available to the server's Gemini key ([] until loaded or on failure). */
export function useModelList() {
  const [models, setModels] = useState([]);
  useEffect(() => {
    let alive = true;
    loadModels().then((list) => alive && setModels(list));
    return () => {
      alive = false;
    };
  }, []);
  return models;
}
