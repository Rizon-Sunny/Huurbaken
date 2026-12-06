import { notFound } from "next/navigation";

// Catch-all so unknown URLs under a valid locale render the localized 404 page
// (inside the normal layout) instead of Next's generic one.
export default function CatchAll() {
  notFound();
}
