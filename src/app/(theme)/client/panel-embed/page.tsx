import { Suspense } from "react";
import PanelEmbedClient from "./panel-embed-client";

export default function PanelEmbedPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-neutral-400">Loading database editor…</div>}>
      <PanelEmbedClient />
    </Suspense>
  );
}
