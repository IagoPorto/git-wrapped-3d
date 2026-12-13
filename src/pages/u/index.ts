// /u?u=name → /u/name. Lets the landing form work without JavaScript.
import type { APIRoute } from "astro";
import { isValidUsername } from "../../lib/fetchYear";

export const prerender = false;

export const GET: APIRoute = ({ url, redirect }) => {
  const u = (url.searchParams.get("u") ?? "").trim().replace(/^@/, "");
  if (!isValidUsername(u)) return redirect("/?error=invalid", 303);
  return redirect(`/u/${encodeURIComponent(u)}`, 303);
};
