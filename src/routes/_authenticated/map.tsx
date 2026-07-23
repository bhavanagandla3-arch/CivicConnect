import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LeafletMap } from "@/components/leaflet-map";
import { fetchAllComplaints, fetchCategories } from "@/lib/queries";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/map")({
  head: () => ({
    meta: [
      { title: "Village map — Smart Village Complaint Portal" },
      { name: "description", content: "Interactive map of village complaints with category filters to see what's happening near you." },
    ],
  }),
  component: MapPage,
});

function MapPage() {
  const { t, lang } = useI18n();
  const { data: items = [] } = useQuery({ queryKey: ["all-complaints"], queryFn: fetchAllComplaints });
  const { data: cats = [] } = useQuery({ queryKey: ["cats"], queryFn: fetchCategories });
  const [cat, setCat] = useState<string>("all");
  const filtered = cat === "all" ? items : items.filter((c) => c.category_id === cat);
  return (
    <>
      <h1 className="sr-only">Village complaints map</h1>
      <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <CardTitle>{t("villageMap")}</CardTitle>
        <Select value={cat} onValueChange={setCat}>
          <SelectTrigger className="w-56"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {cats.map((c) => <SelectItem key={c.id} value={c.id}>{lang === "te" && c.name_te ? c.name_te : c.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        <LeafletMap complaints={filtered} />
      </CardContent>
      </Card>
    </>
  );
}