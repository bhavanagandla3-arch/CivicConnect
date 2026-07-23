import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { MapPin, Sparkles, Upload } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { classifyComplaint } from "@/lib/complaints.functions";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { fetchCategories, fetchDepartments } from "@/lib/queries";
import type { Priority } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/submit")({
  head: () => ({
    meta: [
      { title: "Submit a complaint — Smart Village Complaint Portal" },
      { name: "description", content: "File a new village complaint with photos, GPS, and AI-powered categorization to route it to the right department." },
    ],
  }),
  component: Submit,
});

function Submit() {
  const { user } = useAuth();
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const classify = useServerFn(classifyComplaint);

  const { data: categories = [] } = useQuery({ queryKey: ["cats"], queryFn: fetchCategories });
  const { data: departments = [] } = useQuery({ queryKey: ["depts"], queryFn: fetchDepartments });

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [departmentId, setDepartmentId] = useState<string>("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [locationText, setLocationText] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [aiBusy, setAiBusy] = useState(false);
  const [busy, setBusy] = useState(false);

  const detect = () => {
    if (!navigator.geolocation) return toast.error("Geolocation unavailable");
    navigator.geolocation.getCurrentPosition(
      (p) => setCoords({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => toast.error("Could not get location")
    );
  };

  const runAI = async () => {
    if (!title || !description) return toast.error("Add title and description first");
    setAiBusy(true);
    try {
      const r = await classify({ data: { title, description } });
      const cat = categories.find((c) => c.slug === r.category);
      if (cat) setCategoryId(cat.id);
      const dep = departments.find((d) => d.name === r.department);
      if (dep) setDepartmentId(dep.id);
      setPriority(r.priority as Priority);
      toast.success(`${t("aiAssigned")} ${r.department} (${r.priority})`);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setAiBusy(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    try {
      let finalCat = categoryId, finalDept = departmentId, finalPriority = priority, summary: string | null = null;
      if (!finalCat || !finalDept) {
        try {
          const r = await classify({ data: { title, description } });
          if (!finalCat) finalCat = categories.find((c) => c.slug === r.category)?.id ?? "";
          if (!finalDept) finalDept = departments.find((d) => d.name === r.department)?.id ?? "";
          finalPriority = r.priority as Priority;
          summary = r.summary;
        } catch { /* ignore - manual fallback */ }
      }

      // Upload images
      const urls: string[] = [];
      for (const f of files) {
        const path = `${user.id}/${Date.now()}-${f.name}`;
        const { error } = await supabase.storage.from("complaint-images").upload(path, f);
        if (!error) {
          const { data } = await supabase.storage.from("complaint-images").createSignedUrl(path, 60 * 60 * 24 * 365);
          if (data?.signedUrl) urls.push(data.signedUrl);
        }
      }

      const { data, error } = await supabase.from("complaints").insert({
        user_id: user.id,
        title,
        description,
        category_id: finalCat || null,
        department_id: finalDept || null,
        priority: finalPriority,
        location_text: locationText || null,
        latitude: coords?.lat ?? null,
        longitude: coords?.lng ?? null,
        image_urls: urls,
        ai_summary: summary,
      }).select("id").single();
      if (error) throw error;
      toast.success("Complaint submitted");
      navigate({ to: "/complaints/$id", params: { id: data!.id } });
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="sr-only">Submit a new complaint</h1>
      <Card>
        <CardHeader><CardTitle>{t("submitComplaint")}</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            <div><Label>{t("title")}</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={200} /></div>
            <div><Label>{t("description")}</Label><Textarea value={description} onChange={(e) => setDescription(e.target.value)} required rows={5} maxLength={2000} /></div>
            <div>
              <Button type="button" variant="secondary" size="sm" onClick={runAI} disabled={aiBusy}>
                <Sparkles className="h-4 w-4 mr-2" /> {aiBusy ? t("aiClassify") : "AI auto-categorize"}
              </Button>
            </div>
            <div className="grid md:grid-cols-3 gap-3">
              <div>
                <Label>{t("category")}</Label>
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{lang === "te" && c.name_te ? c.name_te : c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{t("department")}</Label>
                <Select value={departmentId} onValueChange={setDepartmentId}>
                  <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
                  <SelectContent>
                    {departments.map((d) => (
                      <SelectItem key={d.id} value={d.id}>{lang === "te" && d.name_te ? d.name_te : d.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{t("priority")}</Label>
                <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(["low","medium","high","critical"] as Priority[]).map((p) => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>{t("location")}</Label>
              <div className="flex gap-2">
                <Input value={locationText} onChange={(e) => setLocationText(e.target.value)} placeholder="Near…" />
                <Button type="button" variant="outline" onClick={detect}><MapPin className="h-4 w-4 mr-2" />{t("detectGps")}</Button>
              </div>
              {coords && <p className="text-xs text-muted-foreground mt-1">GPS: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}</p>}
            </div>
            <div>
              <Label>{t("images")}</Label>
              <Input type="file" accept="image/*" multiple onChange={(e) => setFiles(Array.from(e.target.files ?? []))} />
              {files.length > 0 && <p className="text-xs text-muted-foreground mt-1">{files.length} file(s) selected</p>}
            </div>
            <Button type="submit" className="w-full" disabled={busy}>
              <Upload className="h-4 w-4 mr-2" /> {busy ? "Submitting…" : t("submit")}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}