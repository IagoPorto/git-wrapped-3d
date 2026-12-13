// Sample chart used on the landing page and /demo until the API is live.
import raw from "../data/fixtures/iagoporto-2026.json";
import { normalize, type RawYearResponse } from "./github";
import { computeStats } from "./stats";

export const demoData = normalize(raw as RawYearResponse, 2026)!;
export const demoStats = computeStats(demoData);
