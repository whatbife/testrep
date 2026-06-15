import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateRecommendation } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListRecommendationsQueryKey, getGetRecommendationSummaryQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { ChevronRight, ChevronLeft, MapPin, CloudRain, AlertTriangle, FileText, CheckCircle, Loader2, Flame, Droplets, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";

const steps = [
  { id: 1, title: "Localização e Topografia", icon: MapPin },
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
  norte: "Norte",
  centro: "Centro",
  alentejo: "Alentejo",
  algarve: "Algarve",
  ribatejo: "Ribatejo",
  beira_interior: "Beira Interior",
  tras_os_montes: "Trás-os-Montes",
};
const soilLabels: Record<string, string> = {
  argiloso: "Argiloso",
  arenoso: "Arenoso",
  franco: "Franco",
  franco_argiloso: "Franco-Argiloso",
  franco_arenoso: "Franco-Arenoso",
  humifero: "Húmifero",
  calcario: "Calcário",
  xistoso: "Xistoso",
  granitico: "Granítico",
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
              <div
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all",
                  isActive ? "bg-primary border-primary text-primary-foreground" :
                  isDone ? "bg-primary/20 border-primary text-primary" :
                  "bg-muted border-border text-muted-foreground"
                )}
              >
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
              <div className={cn(
                "flex-1 h-0.5 mx-2 transition-all",
                isDone ? "bg-primary" : "bg-border"
              )} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function Step1({ conditions, set }: { conditions: Conditions; set: (k: keyof Conditions, v: unknown) => void }) {
  return (
    <div className="space-y-5">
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
              {["N","NE","E","SE","S","SW","W","NW","plano"].map((a) => <SelectItem key={a} value={a}>{a === "plano" ? "Plano" : a}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Declive (%)</Label>
          <Input
            type="number"
            min={0} max={100}
            value={conditions.slope}
            onChange={(e) => set("slope", parseInt(e.target.value, 10) || 0)}
          />
          <p className="text-xs text-muted-foreground">0% = plano, 30% = acentuado, 60%+ = muito acentuado</p>
        </div>
        <div className="space-y-1.5">
          <Label>Altitude (m)</Label>
          <Input
            type="number"
            min={0} max={2000}
            value={conditions.altitude}
            onChange={(e) => set("altitude", parseInt(e.target.value, 10) || 0)}
          />
        </div>
      </div>
    </div>
  );
}

function Step2({ conditions, set }: { conditions: Conditions; set: (k: keyof Conditions, v: unknown) => void }) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <Label>Tipo de Solo</Label>
          <Select value={conditions.soilType} onValueChange={(v) => set("soilType", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(soilLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Precipitação anual (mm)</Label>
          <Input
            type="number"
            min={100} max={3000}
            value={conditions.annualRainfall}
            onChange={(e) => set("annualRainfall", parseInt(e.target.value, 10) || 0)}
          />
          <p className="text-xs text-muted-foreground">Norte: 800–2500mm | Alentejo: 400–600mm | Algarve: 300–500mm</p>
        </div>
        <div className="space-y-1.5">
          <Label>Temperatura média anual (°C)</Label>
          <Input
            type="number"
            min={0} max={30}
            step={0.5}
            value={conditions.avgTemp}
            onChange={(e) => set("avgTemp", parseFloat(e.target.value) || 0)}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Disponibilidade de rega</Label>
          <Select value={conditions.irrigationAvailable ? "sim" : "nao"} onValueChange={(v) => set("irrigationAvailable", v === "sim")}>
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
        <p className="text-xs text-muted-foreground">
          Consulte o ICNF para o índice de risco da sua área.
        </p>
      </div>

      <div className="space-y-3">
        <Label>Condicionantes legais</Label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className={cn(
            "flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors",
            conditions.ren ? "border-amber-400 bg-amber-50" : "border-border bg-background hover:bg-muted/50"
          )}>
            <input
              type="checkbox"
              checked={conditions.ren}
              onChange={(e) => set("ren", e.target.checked)}
              className="mt-0.5"
            />
            <div>
              <p className="font-medium text-sm">REN</p>
              <p className="text-xs text-muted-foreground">Reserva Ecológica Nacional — restrições a usos agrícolas e florestais</p>
            </div>
          </label>
          <label className={cn(
            "flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors",
            conditions.rea ? "border-blue-400 bg-blue-50" : "border-border bg-background hover:bg-muted/50"
          )}>
            <input
              type="checkbox"
              checked={conditions.rea}
              onChange={(e) => set("rea", e.target.checked)}
              className="mt-0.5"
            />
            <div>
              <p className="font-medium text-sm">RAN</p>
              <p className="text-xs text-muted-foreground">Reserva Agrícola Nacional — florestação pode estar restrita</p>
            </div>
          </label>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Condicionantes PDM / PMOT (opcional)</Label>
        <Textarea
          placeholder="Indique eventuais restrições do Plano Diretor Municipal ou outros planos de ordenamento..."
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

function SummaryStep({ conditions, plotName }: { conditions: Conditions; plotName: string }) {
  const fireRiskLabels: Record<string, string> = { baixo: "Baixo", medio: "Médio", alto: "Alto", muito_alto: "Muito Alto" };
  return (
    <div className="space-y-4">
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Localização e Topografia</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div><p className="text-xs text-muted-foreground">Região</p><p className="font-medium">{regionLabels[conditions.region] ?? conditions.region}</p></div>
          <div><p className="text-xs text-muted-foreground">Exposição</p><p className="font-medium">{conditions.aspect}</p></div>
          <div><p className="text-xs text-muted-foreground">Declive</p><p className="font-medium">{conditions.slope}%</p></div>
          <div><p className="text-xs text-muted-foreground">Altitude</p><p className="font-medium">{conditions.altitude} m</p></div>
        </CardContent>
      </Card>
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Clima e Solo</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div><p className="text-xs text-muted-foreground">Solo</p><p className="font-medium capitalize">{soilLabels[conditions.soilType] ?? conditions.soilType}</p></div>
          <div><p className="text-xs text-muted-foreground">Precipitação</p><p className="font-medium">{conditions.annualRainfall} mm/ano</p></div>
          <div><p className="text-xs text-muted-foreground">Temp. média</p><p className="font-medium">{conditions.avgTemp} °C</p></div>
          <div><p className="text-xs text-muted-foreground">Regadio</p><p className="font-medium">{conditions.irrigationAvailable ? "Sim" : "Não"}</p></div>
        </CardContent>
      </Card>
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Condicionantes</CardTitle>
        </CardHeader>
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
          {conditions.pdmRestrictions && (
            <p className="text-xs text-muted-foreground">PDM: {conditions.pdmRestrictions}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function Recomendar() {
  const [step, setStep] = useState(1);
  const [plotName, setPlotName] = useState("");
  const [conditions, setConditions] = useState<Conditions>(defaultConditions);
  const createMutation = useCreateRecommendation();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();
  const [submittedId, setSubmittedId] = useState<number | null>(null);
  const [results, setResults] = useState<unknown[] | null>(null);

  const set = (k: keyof Conditions, v: unknown) => {
    setConditions((c) => ({ ...c, [k]: v }));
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
      score: number;
      suitabilityLabel: string;
      justification: string;
      caveats: string[];
      restrictedByLegislation: boolean;
    }>;

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-serif text-3xl font-bold text-foreground">Resultados</h1>
            <p className="text-muted-foreground mt-1">{recs.length} culturas analisadas para a sua parcela</p>
          </div>
          <div className="flex gap-2">
            <Link href={`/recomendacoes/${submittedId}`}>
              <Button variant="outline">Ver detalhe completo</Button>
            </Link>
            <Button onClick={() => { setResults(null); setSubmittedId(null); setStep(1); setConditions(defaultConditions); setPlotName(""); }}>
              Nova análise
            </Button>
          </div>
        </div>

        <div className="space-y-4">
          {recs.map((r, i) => {
            const config = suitabilityConfig[r.suitabilityLabel] ?? suitabilityConfig.pouco_adequada;
            return (
              <Card key={i} className={`border ${config.bg}`}>
                <CardContent className="p-5">
                  <div className="flex flex-col md:flex-row md:items-start gap-4">
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm flex items-center justify-center">
                        {i + 1}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <Link href={`/catalogo/${r.crop.id}`}>
                          <h3 className="font-semibold text-foreground hover:text-primary transition-colors cursor-pointer">{r.crop.name}</h3>
                        </Link>
                        <Badge variant="outline" className="text-xs">{typeLabels[r.crop.type] ?? r.crop.type}</Badge>
                        <span className={`text-xs font-semibold ${config.color}`}>{config.label}</span>
                        {r.restrictedByLegislation && (
                          <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-200">Condicionante Legal</Badge>
                        )}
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
                              <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                              <span>{c}</span>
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
            {(() => { const S = steps[step - 1]; const Icon = S.icon; return <Icon className="w-5 h-5 text-primary" />; })()}
            <CardTitle className="text-lg">{steps[step - 1].title}</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="pb-6">
          {step === 1 && (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <Label>Nome da parcela (opcional)</Label>
                <Input
                  placeholder="Ex: Herdade do Vale, Quinta da Serra..."
                  value={plotName}
                  onChange={(e) => setPlotName(e.target.value)}
                />
              </div>
              <Step1 conditions={conditions} set={set} />
            </div>
          )}
          {step === 2 && <Step2 conditions={conditions} set={set} />}
          {step === 3 && <Step3 conditions={conditions} set={set} />}
          {step === 4 && <SummaryStep conditions={conditions} plotName={plotName} />}
        </CardContent>
      </Card>

      <div className="flex justify-between mt-6">
        <Button
          variant="outline"
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          disabled={step === 1}
          className="gap-2"
        >
          <ChevronLeft className="w-4 h-4" /> Anterior
        </Button>

        {step < 4 ? (
          <Button onClick={() => setStep((s) => Math.min(4, s + 1))} className="gap-2">
            Seguinte <ChevronRight className="w-4 h-4" />
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={createMutation.isPending}
            className="gap-2"
          >
            {createMutation.isPending ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> A analisar...</>
            ) : (
              <><CheckCircle className="w-4 h-4" /> Obter Recomendação</>
            )}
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
