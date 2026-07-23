import { useEffect, useState } from "react";
import type { Complaint } from "@/lib/queries";

export function LeafletMap({ complaints, height = 480 }: { complaints: Complaint[]; height?: number }) {
  const [Comp, setComp] = useState<null | typeof import("./leaflet-map-inner")>(null);
  useEffect(() => {
    import("./leaflet-map-inner").then(setComp);
  }, []);
  if (!Comp) {
    return (
      <div className="rounded-lg border bg-muted animate-pulse" style={{ height }} />
    );
  }
  return <Comp.LeafletMapInner complaints={complaints} height={height} />;
}