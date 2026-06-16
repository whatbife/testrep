import { useState } from "react";
import { useLocation } from "wouter";
import {
  useCreateRecommendation,
  useListMunicipalities,
  useGetLocationData,
  getListRecommendationsQueryKey,
  getGetRecommendationSummaryQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  ChevronRight, ChevronLeft, MapPin, CloudRain, AlertTriangle,
  FileText, CheckCircle, Loader2, Flame, Droplets, TrendingUp,
  Sparkles, RefreshCw, Map,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";
import { MapPicker } from "@/components/map-picker";

const steps = [
  { id: 1, title: "Localização", icon: MapPin },
  { id: 2, title: "Clima e Solo", icon: CloudRain },
  { id: 3, title: "Condicionantes", icon: AlertTriangle },
  { id: 4, title: "Resumo", icon: FileText },
];

interface Conditions {
  soilType: string;
  region: string;
  slope: number;
  aspect: string;
  altitude: number;
  annualRainfall: number;
  avgTemp: number;
  irrigationAvailable: boolean;
  fireRisk: string;
  ren: boolean;
  rea: boolean;
  pdmRestrictions: string;
  notes: string;
}

const defaultConditions: Conditions = {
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
  pdmRestrictions: "",
  notes: "",
};

const regionLabels: Record<string, string> = {
  norte: "Norte", centro: "Centro", alentejo: "Alentejo", algarve: "Algarve",
  ribatejo: "Ribatejo", beira_interior: "Beira Interior", tras_os_montes: "Trás-os-Montes",
};
const soilLabels: Record<string, string> = {
  argiloso: "Argiloso", arenoso: "Arenoso", franco: "Franco",
  franco_argiloso: "Franco-Argiloso", franco_arenoso: "Franco-Arenoso",
  humifero: "Húmifero", calcario: "Calcário", xistoso: "Xistoso", granitico: "Granítico",
};
const suitabilityConfig: Record<string, { label: string; color: string; bg: string; bar: string }> = {
  muito_adequada: { label: "Muito Adequada", color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200", bar: "bg-emerald-500" },
  adequada: { label: "Adequada", color: "text-green-700", bg: "bg-green-50 border-green-200", bar: "bg-green-500" },
  moderadamente_adequada: { label: "Mod. Adequada", color: "text-amber-700", bg: "bg-amber-50 border-amber-200", bar: "bg-amber-500" },
  pouco_adequada: { label: "Pouco Adequada", color: "text-red-700", bg: "bg-red-50 border-red-200", bar: "bg-red-400" },
};
const resistanceLabel: Record<string, string> = {
  baixa: "Baixa", media: "Média", alta: "Alta", muito_alta: "Muito Alta",
};
const typeLabels: Record<string, string> = {
  agricola: "Agrícola", florestal: "Florestal", pastagem: "Pastagem", horticola: "Hortícola",
};

function StepIndicator({ currentStep }: { currentStep: number }) {
  return (
    <div className="flex items-center justify-between mb-8">
      {steps.map((step, index) => {
        const Icon = step.icon;
        const isActive = step.id === currentStep;
        const isDone = step.id < currentStep;
        return (
          <div key={step.id} className="flex items-center flex-1">
            <div className="flex flex-col items-center">
              <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all",
                isActive ? "bg-primary border-primary text-primary-foreground" :
                isDone ? "bg-primary/20 border-primary text-primary" :
                "bg-muted border-border text-muted-foreground"
              )}>
                {isDone ? <CheckCircle className="w-5 h-5" /> : <Icon className="w-4 h-4" />}
              </div>
              <span className={cn(
                "text-xs mt-1.5 font-medium text-center hidden md:block max-w-[80px]",
                isActive ? "text-primary" : isDone ? "text-primary/70" : "text-muted-foreground"
              )}>
                {step.title}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div className={cn("flex-1 h-0.5 mx-2 transition-all", isDone ? "bg-primary" : "bg-border")} />
            )}
          </div>
        );
      })}
    </div>
  );
}

type AutofillPayload = {
  region: string;
  altitude: number;
  annualRainfall: number;
  avgTemp: number;
  soilType: string;
  soilSuggestion: string | null | undefined;
  landUseClass: string | null | undefined;
  landUseSource: string | null | undefined;
  municipalityName: string;
  district: string;
  lat?: number;
  lng?: number;
};

type LocationApiResponse = {
  municipality: { name: string; district: string; altitude: number; lat: number; lng: number };
  climate: { annualRainfall: number; avgTemp: number; rainfallSource: string; tempSource: string };
  soil: { typicalSoils: string[]; suggestion: string | null; landUseClass: string | null; landUseSource: string | null };
  region: string;
};

async function fetchLocationData(url: string): Promise<AutofillPayload> {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Erro ao carregar dados");
  const data = (await res.json()) as LocationApiResponse;
  return {
    region: data.region,
    altitude: data.municipality.altitude,
    annualRainfall: data.climate.annualRainfall,
    avgTemp: data.climate.avgTemp,
    soilType: data.soil.suggestion ?? data.soil.typicalSoils[0] ?? "franco",
    soilSuggestion: data.soil.suggestion,
    landUseClass: data.soil.landUseClass,
    landUseSource: data.soil.landUseSource,
    municipalityName: data.municipality.name,
    district: data.municipality.district,
    lat: data.municipality.lat,
    lng: data.municipality.lng,
  };
}

// Municipality picker with auto-fill from IPMA + DGT
function MunicipalityAutofill({
  onFill,
}: {
  onFill: (data: AutofillPayload) => void;
}) {
  const { data: municipalities } = useListMunicipalities();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [filled, setFilled] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = (municipalities ?? []).filter(
    (m) =>
      !searchQuery ||
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.district.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleFill = async () => {
    if (!selectedId) return;
    setLoading(true);
    try {
      const payload = await fetchLocationData(`/api/location/data?municipalityId=${selectedId}`);
      onFill(payload);
      setFilled(`${payload.municipalityName}, ${payload.district}`);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-3">
      <div className="flex items-center gap-2 mb-1">
        <Sparkles className="w-4 h-4 text-primary" />
        <p className="text-sm font-semibold text-foreground">Preencher automaticamente com IPMA + DGT</p>
      </div>
      <p className="text-xs text-muted-foreground">
        Selecione o concelho mais próximo para obter precipitação, temperatura e solo a partir de dados oficiais do IPMA (normais 1981-2010) e Carta de Ocupação do Solo do DGT.
      </p>
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1 space-y-1.5">
          <div className="relative">
            <Input
              placeholder="Filtrar concelho..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8 text-sm pr-8"
            />
          </div>
          <Select
            value={selectedId?.toString() ?? ""}
            onValueChange={(v) => { setSelectedId(parseInt(v, 10)); setFilled(null); }}
          >
            <SelectTrigger className="text-sm">
              <SelectValue placeholder="Selecionar concelho..." />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              {filtered.map((m) => (
                <SelectItem key={m.id} value={m.id.toString()}>
                  {m.name} — {m.district}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          onClick={handleFill}
          disabled={!selectedId || loading}
          className="gap-2 shrink-0 self-end"
          size="sm"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
          Preencher
        </Button>
      </div>
      {filled && (
        <div className="flex items-center gap-2 flex-wrap pt-1">
          <Badge className="bg-primary/10 text-primary border-primary/20 text-xs">
            <CheckCircle className="w-3 h-3 mr-1" /> Dados preenchidos: {filled}
          </Badge>
          <span className="text-[10px] text-muted-foreground">
            Fonte: IPMA normais 1981-2010 + DGT COS 2018
          </span>
        </div>
      )}
    </div>
  );
}

function Step1({
  conditions, set, autofillData,
  onAutofill, onMapPick, mapLoading, pinnedCoords,
}: {
  conditions: Conditions;
  set: (k: keyof Conditions, v: unknown) => void;
  autofillData: { landUseClass?: string | null; landUseSource?: string | null; district?: string } | null;
  onAutofill: (data: AutofillPayload) => void;
  onMapPick: (lat: number, lng: number) => void;
  mapLoading: boolean;
  pinnedCoords: { lat: number; lng: number } | null;
}) {
  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label className="flex items-center gap-1.5 text-sm font-semibold">
          <MapPin className="w-4 h-4 text-primary" />
          Marcar parcela no mapa
        </Label>
        <p className="text-xs text-muted-foreground -mt-1">
          Clique em qualquer ponto de Portugal para obter dados IPMA + DGT automaticamente.
        </p>
        <MapPicker onPick={onMapPick} loading={mapLoading} pinnedCoords={pinnedCoords} />
      </div>

      <div className="flex items-center gap-2">
        <div className="flex-1 h-px bg-border" />
        <span className="text-xs text-muted-foreground px-2">ou selecionar por concelho</span>
        <div className="flex-1 h-px bg-border" />
      </div>

      <MunicipalityAutofill onFill={onAutofill} />

      {autofillData?.landUseClass && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50 border border-border text-xs">
          <Map className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" />
          <div>
            <span className="font-medium text-foreground">DGT COS 2018: </span>
            <span className="text-muted-foreground">{autofillData.landUseClass}</span>
            {autofillData.landUseSource && (
              <span className="ml-1 text-muted-foreground/60">({autofillData.landUseSource})</span>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <Label>Região</Label>
          <Select value={conditions.region} onValueChange={(v) => set("region", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(regionLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Exposição solar</Label>
          <Select value={conditions.aspect} onValueChange={(v) => set("aspect", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {["N","NE","E","SE","S","SW","W","NW","plano"].map((a) => (
                <SelectItem key={a} value={a}>{a === "plano" ? "Plano" : a}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Declive (%)</Label>
          <Input
            type="number" min={0} max={100}
            value={conditions.slope}
            onChange={(e) => set("slope", parseInt(e.target.value, 10) || 0)}
          />
          <p className="text-xs text-muted-foreground">0% = plano • 30% = acentuado • 60%+ = muito acentuado</p>
        </div>
        <div className="space-y-1.5">
          <Label>Altitude (m)</Label>
          <Input
            type="number" min={0} max={2000}
            value={conditions.altitude}
            onChange={(e) => set("altitude", parseInt(e.target.value, 10) || 0)}
          />
        </div>
      </div>
    </div>
  );
}

function Step2({
  conditions, set, autofillData,
}: {
  conditions: Conditions;
  set: (k: keyof Conditions, v: unknown) => void;
  autofillData: { soilSuggestion?: string | null; landUseClass?: string | null } | null;
}) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <Label className="flex items-center gap-1.5">
            Tipo de Solo
            {autofillData?.soilSuggestion && (
              <span className="text-[10px] font-normal text-primary bg-primary/10 px-1.5 py-0.5 rounded-full">
                DGT sugestão
              </span>
            )}
          </Label>
          <Select value={conditions.soilType} onValueChange={(v) => set("soilType", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(soilLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
            </SelectContent>
          </Select>
          {autofillData?.landUseClass && (
            <p className="text-[11px] text-muted-foreground">
              Inferido da ocupação do solo DGT: <em>{autofillData.landUseClass}</em>
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label className="flex items-center gap-1.5">
            Precipitação anual (mm)
            <span className="text-[10px] font-normal text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded-full">
              IPMA
            </span>
          </Label>
          <Input
            type="number" min={100} max={3000}
            value={conditions.annualRainfall}
            onChange={(e) => set("annualRainfall", parseInt(e.target.value, 10) || 0)}
          />
          <p className="text-xs text-muted-foreground">Normais 1981-2010 • Norte: 800–2500mm | Alentejo: 400–600mm</p>
        </div>
        <div className="space-y-1.5">
          <Label className="flex items-center gap-1.5">
            Temperatura média anual (°C)
            <span className="text-[10px] font-normal text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded-full">
              IPMA
            </span>
          </Label>
          <Input
            type="number" min={0} max={30} step={0.5}
            value={conditions.avgTemp}
            onChange={(e) => set("avgTemp", parseFloat(e.target.value) || 0)}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Disponibilidade de rega</Label>
          <Select
            value={conditions.irrigationAvailable ? "sim" : "nao"}
            onValueChange={(v) => set("irrigationAvailable", v === "sim")}
          >
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="sim">Sim — rega disponível</SelectItem>
              <SelectItem value="nao">Não — sequeiro</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}

function Step3({ conditions, set }: { conditions: Conditions; set: (k: keyof Conditions, v: unknown) => void }) {
  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <Label>Risco de Incêndio</Label>
        <Select value={conditions.fireRisk} onValueChange={(v) => set("fireRisk", v)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="baixo">Baixo</SelectItem>
            <SelectItem value="medio">Médio</SelectItem>
            <SelectItem value="alto">Alto</SelectItem>
            <SelectItem value="muito_alto">Muito Alto</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">Consulte o ICNF para o índice de risco da sua área.</p>
      </div>
      <div className="space-y-3">
        <Label>Condicionantes legais</Label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className={cn(
            "flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors",
            conditions.ren ? "border-amber-400 bg-amber-50" : "border-border bg-background hover:bg-muted/50"
          )}>
            <input type="checkbox" checked={conditions.ren} onChange={(e) => set("ren", e.target.checked)} className="mt-0.5" />
            <div>
              <p className="font-medium text-sm">REN</p>
              <p className="text-xs text-muted-foreground">Reserva Ecológica Nacional</p>
            </div>
          </label>
          <label className={cn(
            "flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors",
            conditions.rea ? "border-blue-400 bg-blue-50" : "border-border bg-background hover:bg-muted/50"
          )}>
            <input type="checkbox" checked={conditions.rea} onChange={(e) => set("rea", e.target.checked)} className="mt-0.5" />
            <div>
              <p className="font-medium text-sm">RAN</p>
              <p className="text-xs text-muted-foreground">Reserva Agrícola Nacional</p>
            </div>
          </label>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Condicionantes PDM / PMOT (opcional)</Label>
        <Textarea
          placeholder="Restrições do Plano Diretor Municipal ou outros planos de ordenamento..."
          value={conditions.pdmRestrictions}
          onChange={(e) => set("pdmRestrictions", e.target.value)}
          rows={3}
        />
      </div>
      <div className="space-y-1.5">
        <Label>Notas adicionais (opcional)</Label>
        <Textarea
          placeholder="Outras características relevantes da parcela..."
          value={conditions.notes}
          onChange={(e) => set("notes", e.target.value)}
          rows={2}
        />
      </div>
    </div>
  );
}

function SummaryStep({ conditions, plotName, autofillMunicipality }: {
  conditions: Conditions;
  plotName: string;
  autofillMunicipality: string | null;
}) {
  const fireRiskLabels: Record<string, string> = { baixo: "Baixo", medio: "Médio", alto: "Alto", muito_alto: "Muito Alto" };
  return (
    <div className="space-y-4">
      {autofillMunicipality && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-primary/5 border border-primary/20 text-xs text-primary">
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span>Dados climáticos e de solo obtidos automaticamente de <strong>IPMA</strong> + <strong>DGT COS 2018</strong> para <strong>{autofillMunicipality}</strong></span>
        </div>
      )}
      <Card className="border-border">
        <CardHeader><CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Localização e Topografia</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div><p className="text-xs text-muted-foreground">Região</p><p className="font-medium">{regionLabels[conditions.region] ?? conditions.region}</p></div>
          <div><p className="text-xs text-muted-foreground">Exposição</p><p className="font-medium">{conditions.aspect}</p></div>
          <div><p className="text-xs text-muted-foreground">Declive</p><p className="font-medium">{conditions.slope}%</p></div>
          <div><p className="text-xs text-muted-foreground">Altitude</p><p className="font-medium">{conditions.altitude} m</p></div>
        </CardContent>
      </Card>
      <Card className="border-border">
        <CardHeader><CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Clima e Solo</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div><p className="text-xs text-muted-foreground">Solo</p><p className="font-medium">{soilLabels[conditions.soilType] ?? conditions.soilType}</p></div>
          <div><p className="text-xs text-muted-foreground">Precipitação</p><p className="font-medium">{conditions.annualRainfall} mm/ano</p></div>
          <div><p className="text-xs text-muted-foreground">Temp. média</p><p className="font-medium">{conditions.avgTemp} °C</p></div>
          <div><p className="text-xs text-muted-foreground">Regadio</p><p className="font-medium">{conditions.irrigationAvailable ? "Sim" : "Não"}</p></div>
        </CardContent>
      </Card>
      <Card className="border-border">
        <CardHeader><CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Condicionantes</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Risco incêndio:</span>
            <span className="font-medium">{fireRiskLabels[conditions.fireRisk] ?? conditions.fireRisk}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {conditions.ren && <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-200">REN</Badge>}
            {conditions.rea && <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">RAN</Badge>}
            {!conditions.ren && !conditions.rea && <span className="text-muted-foreground text-xs">Sem condicionantes REN/RAN</span>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function Recomendar() {
  const [step, setStep] = useState(1);
  const [plotName, setPlotName] = useState("");
  const [conditions, setConditions] = useState<Conditions>(defaultConditions);
  const [autofillData, setAutofillData] = useState<{
    landUseClass?: string | null;
    landUseSource?: string | null;
    soilSuggestion?: string | null;
    district?: string;
    municipalityName?: string;
  } | null>(null);
  const [mapLoading, setMapLoading] = useState(false);
  const [pinnedCoords, setPinnedCoords] = useState<{ lat: number; lng: number } | null>(null);
  const createMutation = useCreateRecommendation();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();
  const [submittedId, setSubmittedId] = useState<number | null>(null);
  const [results, setResults] = useState<unknown[] | null>(null);

  const set = (k: keyof Conditions, v: unknown) => setConditions((c) => ({ ...c, [k]: v }));

  const applyAutofill = (data: AutofillPayload) => {
    setConditions((c) => ({
      ...c,
      region: data.region,
      altitude: data.altitude,
      annualRainfall: data.annualRainfall,
      avgTemp: data.avgTemp,
      soilType: data.soilType,
    }));
    setAutofillData({
      landUseClass: data.landUseClass,
      landUseSource: data.landUseSource,
      soilSuggestion: data.soilSuggestion,
      district: data.district,
      municipalityName: data.municipalityName,
    });
    if (data.lat != null && data.lng != null) {
      setPinnedCoords({ lat: data.lat, lng: data.lng });
    }
  };

  const handleMapPick = async (lat: number, lng: number) => {
    setMapLoading(true);
    try {
      const payload = await fetchLocationData(`/api/location/coords?lat=${lat.toFixed(6)}&lng=${lng.toFixed(6)}`);
      applyAutofill(payload);
    } catch {
      // silent — map click fails gracefully
    } finally {
      setMapLoading(false);
    }
  };

  const handleSubmit = () => {
    createMutation.mutate({
      data: {
        plotName: plotName || null,
        plotId: null,
        conditions: conditions as unknown as Parameters<typeof createMutation.mutate>[0]["data"]["conditions"],
      },
    }, {
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: getListRecommendationsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetRecommendationSummaryQueryKey() });
        setSubmittedId(data.id);
        setResults(data.results as unknown[]);
      },
    });
  };

  // Results view
  if (results && submittedId) {
    const recs = results as Array<{
      crop: { id: number; name: string; type: string; fireResistance: string; droughtTolerance: string; economicPotential: string };
      score: number; suitabilityLabel: string; justification: string; caveats: string[]; restrictedByLegislation: boolean;
    }>;
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="font-serif text-3xl font-bold text-foreground">Resultados</h1>
            <p className="text-muted-foreground mt-1">{recs.length} culturas analisadas</p>
          </div>
          <div className="flex gap-2">
            <Link href={`/recomendacoes/${submittedId}`}>
              <Button variant="outline">Ver detalhe completo</Button>
            </Link>
            <Button onClick={() => { setResults(null); setSubmittedId(null); setStep(1); setConditions(defaultConditions); setPlotName(""); setAutofillData(null); }}>
              Nova análise
            </Button>
          </div>
        </div>
        {autofillData?.municipalityName && (
          <div className="flex items-center gap-2 text-xs text-primary bg-primary/5 border border-primary/20 rounded-lg px-3 py-2">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>Condições baseadas em dados <strong>IPMA + DGT COS 2018</strong> para {autofillData.municipalityName}</span>
          </div>
        )}
        <div className="space-y-4">
          {recs.map((r, i) => {
            const config = suitabilityConfig[r.suitabilityLabel] ?? suitabilityConfig.pouco_adequada;
            return (
              <Card key={i} className={`border ${config.bg}`}>
                <CardContent className="p-5">
                  <div className="flex flex-col md:flex-row md:items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm flex items-center justify-center shrink-0">{i + 1}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <Link href={`/catalogo/${r.crop.id}`}>
                          <h3 className="font-semibold text-foreground hover:text-primary transition-colors cursor-pointer">{r.crop.name}</h3>
                        </Link>
                        <Badge variant="outline" className="text-xs">{typeLabels[r.crop.type] ?? r.crop.type}</Badge>
                        <span className={`text-xs font-semibold ${config.color}`}>{config.label}</span>
                        {r.restrictedByLegislation && <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-200">Condicionante Legal</Badge>}
                      </div>
                      <div className="flex items-center gap-3 mb-3">
                        <div className="flex-1 h-2 bg-black/10 rounded-full overflow-hidden">
                          <div className={`h-2 rounded-full ${config.bar}`} style={{ width: `${r.score}%` }} />
                        </div>
                        <span className="text-lg font-bold text-foreground shrink-0">{Math.round(r.score)}%</span>
                      </div>
                      <p className="text-sm text-foreground mb-3">{r.justification}</p>
                      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mb-2">
                        <span className="flex items-center gap-1"><Flame className="w-3.5 h-3.5 text-orange-400" />Fogo: {resistanceLabel[r.crop.fireResistance] ?? r.crop.fireResistance}</span>
                        <span className="flex items-center gap-1"><Droplets className="w-3.5 h-3.5 text-blue-400" />Seca: {resistanceLabel[r.crop.droughtTolerance] ?? r.crop.droughtTolerance}</span>
                        <span className="flex items-center gap-1"><TrendingUp className="w-3.5 h-3.5 text-green-500" />Pot.: {resistanceLabel[r.crop.economicPotential] ?? r.crop.economicPotential}</span>
                      </div>
                      {r.caveats && r.caveats.length > 0 && (
                        <div className="space-y-1">
                          {r.caveats.map((c, j) => (
                            <div key={j} className="flex items-start gap-2 text-xs text-amber-700">
                              <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" /><span>{c}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-foreground">Nova Recomendação</h1>
        <p className="text-muted-foreground mt-1">Descreva as condições da sua parcela para obter recomendações personalizadas</p>
      </div>
      <StepIndicator currentStep={step} />
      <Card className="border-border">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            {(() => { const S = steps[step - 1]!; const Icon = S.icon; return <Icon className="w-5 h-5 text-primary" />; })()}
            <CardTitle className="text-lg">{steps[step - 1]!.title}</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="pb-6">
          {step === 1 && (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <Label>Nome da parcela (opcional)</Label>
                <Input placeholder="Ex: Herdade do Vale, Quinta da Serra..." value={plotName} onChange={(e) => setPlotName(e.target.value)} />
              </div>
              <Step1
                conditions={conditions}
                set={set}
                autofillData={autofillData}
                onAutofill={applyAutofill}
                onMapPick={handleMapPick}
                mapLoading={mapLoading}
                pinnedCoords={pinnedCoords}
              />
            </div>
          )}
          {step === 2 && <Step2 conditions={conditions} set={set} autofillData={autofillData} />}
          {step === 3 && <Step3 conditions={conditions} set={set} />}
          {step === 4 && (
            <SummaryStep
              conditions={conditions}
              plotName={plotName}
              autofillMunicipality={autofillData?.municipalityName && autofillData?.district
                ? `${autofillData.municipalityName}, ${autofillData.district}`
                : null}
            />
          )}
        </CardContent>
      </Card>
      <div className="flex justify-between mt-6">
        <Button variant="outline" onClick={() => setStep((s) => Math.max(1, s - 1))} disabled={step === 1} className="gap-2">
          <ChevronLeft className="w-4 h-4" /> Anterior
        </Button>
        {step < 4 ? (
          <Button onClick={() => setStep((s) => Math.min(4, s + 1))} className="gap-2">
            Seguinte <ChevronRight className="w-4 h-4" />
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={createMutation.isPending} className="gap-2">
            {createMutation.isPending
              ? <><Loader2 className="w-4 h-4 animate-spin" /> A analisar...</>
              : <><CheckCircle className="w-4 h-4" /> Obter Recomendação</>}
          </Button>
        )}
      </div>
      {createMutation.isError && (
        <div className="mt-4 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-sm text-destructive">
          Erro ao obter recomendação. Verifique a ligação ao servidor.
        </div>
      )}
    </div>
  );
}
