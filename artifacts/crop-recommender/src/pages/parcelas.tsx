import { useState } from "react";
import { Link } from "wouter";
import {
  useListPlots,
  useCreatePlot,
  useDeletePlot,
  getListPlotsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Map, Plus, Trash2, ExternalLink, Trees } from "lucide-react";

const regionLabels: Record<string, string> = {
  norte: "Norte", centro: "Centro", alentejo: "Alentejo", algarve: "Algarve",
  ribatejo: "Ribatejo", beira_interior: "Beira Interior", tras_os_montes: "Trás-os-Montes",
};
const soilLabels: Record<string, string> = {
  argiloso: "Argiloso", arenoso: "Arenoso", franco: "Franco", franco_argiloso: "Franco-Argiloso",
  franco_arenoso: "Franco-Arenoso", humifero: "Húmifero", calcario: "Calcário", xistoso: "Xistoso", granitico: "Granítico",
};

const defaultConditions = {
  soilType: "franco",
  region: "centro",
  slope: 5,
  aspect: "S",
  altitude: 200,
  annualRainfall: 700,
  avgTemp: 15,
  irrigationAvailable: false,
  fireRisk: "medio",
  ren: false,
  rea: false,
};

export default function Parcelas() {
  const { data: plots, isLoading } = useListPlots();
  const createMutation = useCreatePlot();
  const deleteMutation = useDeletePlot();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", area: "", conditions: defaultConditions });

  const handleCreate = () => {
    if (!form.name.trim()) return;
    createMutation.mutate({
      data: {
        name: form.name,
        area: form.area ? parseFloat(form.area) : null,
        conditions: form.conditions as unknown as Parameters<typeof createMutation.mutate>[0]["data"]["conditions"],
      },
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPlotsQueryKey() });
        setOpen(false);
        setForm({ name: "", area: "", conditions: defaultConditions });
      },
    });
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate({ id }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getListPlotsQueryKey() }),
    });
  };

  const setCondition = (key: string, value: unknown) => {
    setForm((f) => ({ ...f, conditions: { ...f.conditions, [key]: value } }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Parcelas</h1>
          <p className="text-muted-foreground mt-1">Gestão das suas explorações agrícolas e florestais</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" /> Nova Parcela
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Adicionar Parcela</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-1.5">
                  <Label>Nome da parcela</Label>
                  <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Ex: Herdade do Vale" />
                </div>
                <div className="space-y-1.5">
                  <Label>Área (ha)</Label>
                  <Input type="number" value={form.area} onChange={(e) => setForm((f) => ({ ...f, area: e.target.value }))} placeholder="Ex: 5.5" />
                </div>
                <div className="space-y-1.5">
                  <Label>Região</Label>
                  <Select value={form.conditions.region} onValueChange={(v) => setCondition("region", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(regionLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Tipo de Solo</Label>
                  <Select value={form.conditions.soilType} onValueChange={(v) => setCondition("soilType", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(soilLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Declive (%)</Label>
                  <Input type="number" value={form.conditions.slope} onChange={(e) => setCondition("slope", parseInt(e.target.value, 10))} />
                </div>
                <div className="space-y-1.5">
                  <Label>Exposição</Label>
                  <Select value={form.conditions.aspect} onValueChange={(v) => setCondition("aspect", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["N","NE","E","SE","S","SW","W","NW","plano"].map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Precipitação (mm/ano)</Label>
                  <Input type="number" value={form.conditions.annualRainfall} onChange={(e) => setCondition("annualRainfall", parseInt(e.target.value, 10))} />
                </div>
                <div className="space-y-1.5">
                  <Label>Temp. média (°C)</Label>
                  <Input type="number" value={form.conditions.avgTemp} onChange={(e) => setCondition("avgTemp", parseFloat(e.target.value))} />
                </div>
                <div className="space-y-1.5">
                  <Label>Risco Incêndio</Label>
                  <Select value={form.conditions.fireRisk} onValueChange={(v) => setCondition("fireRisk", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="baixo">Baixo</SelectItem>
                      <SelectItem value="medio">Médio</SelectItem>
                      <SelectItem value="alto">Alto</SelectItem>
                      <SelectItem value="muito_alto">Muito Alto</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Altitude (m)</Label>
                  <Input type="number" value={form.conditions.altitude} onChange={(e) => setCondition("altitude", parseInt(e.target.value, 10))} />
                </div>
              </div>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.conditions.irrigationAvailable} onChange={(e) => setCondition("irrigationAvailable", e.target.checked)} className="rounded" />
                  <span className="text-sm">Regadio disponível</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.conditions.ren} onChange={(e) => setCondition("ren", e.target.checked)} className="rounded" />
                  <span className="text-sm">REN</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.conditions.rea} onChange={(e) => setCondition("rea", e.target.checked)} className="rounded" />
                  <span className="text-sm">RAN</span>
                </label>
              </div>
              <Button onClick={handleCreate} disabled={createMutation.isPending} className="w-full">
                {createMutation.isPending ? "A guardar..." : "Guardar Parcela"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : !plots || plots.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-border rounded-2xl">
          <Map className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-40" />
          <h3 className="font-semibold text-foreground mb-2">Nenhuma parcela guardada</h3>
          <p className="text-muted-foreground text-sm mb-6">Adicione as suas parcelas para reutilizar as condições em futuras recomendações.</p>
          <Button onClick={() => setOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" /> Adicionar Parcela
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {plots.map((plot) => {
            const conditions = plot.conditions as Record<string, unknown>;
            const date = new Date(plot.createdAt);
            return (
              <Card key={plot.id} className="border-border">
                <CardContent className="p-5">
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <Trees className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-foreground">{plot.name}</h3>
                        {plot.area && (
                          <span className="text-xs text-muted-foreground">{plot.area} ha</span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {regionLabels[conditions.region as string] ?? conditions.region as string} •{" "}
                        {soilLabels[conditions.soilType as string] ?? conditions.soilType as string} •{" "}
                        {conditions.slope as number}% declive • {conditions.annualRainfall as number} mm/ano •{" "}
                        Criada {date.toLocaleDateString("pt-PT")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Link href={`/recomendar?plotId=${plot.id}`}>
                        <Button variant="outline" size="sm" className="gap-2">
                          <ExternalLink className="w-3.5 h-3.5" /> Recomendar
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-destructive h-8 w-8"
                        onClick={() => handleDelete(plot.id)}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
