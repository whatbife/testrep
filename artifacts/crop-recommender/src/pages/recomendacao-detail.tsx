import { useRoute, Link } from "wouter";
import { useGetRecommendation, getGetRecommendationQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, CheckCircle, AlertTriangle, AlertCircle, Flame, Droplets, TrendingUp } from "lucide-react";

const suitabilityConfig: Record<string, { label: string; color: string; bg: string; bar: string }> = {
  muito_adequada: { label: "Muito Adequada", color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200", bar: "bg-emerald-500" },
  adequada: { label: "Adequada", color: "text-green-700", bg: "bg-green-50 border-green-200", bar: "bg-green-500" },
  moderadamente_adequada: { label: "Moderadamente Adequada", color: "text-amber-700", bg: "bg-amber-50 border-amber-200", bar: "bg-amber-500" },
  pouco_adequada: { label: "Pouco Adequada", color: "text-red-700", bg: "bg-red-50 border-red-200", bar: "bg-red-400" },
};

const regionLabels: Record<string, string> = {
  norte: "Norte", centro: "Centro", alentejo: "Alentejo", algarve: "Algarve",
  ribatejo: "Ribatejo", beira_interior: "Beira Interior", tras_os_montes: "Trás-os-Montes",
};
const soilLabels: Record<string, string> = {
  argiloso: "Argiloso", arenoso: "Arenoso", franco: "Franco", franco_argiloso: "Franco-Argiloso",
  franco_arenoso: "Franco-Arenoso", humifero: "Húmifero", calcario: "Calcário", xistoso: "Xistoso", granitico: "Granítico",
};
const resistanceLabel: Record<string, string> = {
  baixa: "Baixa", media: "Média", alta: "Alta", muito_alta: "Muito Alta",
};
const typeLabels: Record<string, string> = {
  agricola: "Agrícola", florestal: "Florestal", pastagem: "Pastagem", horticola: "Hortícola",
};

export default function RecomendacaoDetail() {
  const [match, params] = useRoute("/recomendacoes/:id");
  const id = match ? parseInt(params.id, 10) : 0;
  const { data: rec, isLoading } = useGetRecommendation(id, {
    query: { enabled: !!id, queryKey: getGetRecommendationQueryKey(id) },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 rounded-xl" />
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-40 rounded-xl" />)}
        </div>
      </div>
    );
  }

  if (!rec) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">Recomendação não encontrada.</p>
        <Link href="/recomendacoes">
          <Button variant="outline" className="mt-4">Voltar</Button>
        </Link>
      </div>
    );
  }

  const conditions = rec.conditions as Record<string, unknown>;
  const results = rec.results as Array<{
    crop: { id: number; name: string; scientificName?: string; type: string; fireResistance: string; droughtTolerance: string; economicPotential: string };
    score: number;
    suitabilityLabel: string;
    justification: string;
    caveats: string[];
    restrictedByLegislation: boolean;
  }>;
  const date = new Date(rec.createdAt);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/recomendacoes">
          <Button variant="ghost" size="sm" className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Recomendações
          </Button>
        </Link>
      </div>

      {/* Conditions summary */}
      <Card className="border-border bg-muted/30">
        <CardHeader>
          <CardTitle className="text-base font-semibold flex items-center justify-between">
            <span>{rec.plotName ?? "Parcela sem nome"}</span>
            <span className="text-xs font-normal text-muted-foreground">
              {date.toLocaleDateString("pt-PT", { day: "2-digit", month: "long", year: "numeric" })}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Região</p>
              <p className="font-medium">{regionLabels[conditions.region as string] ?? conditions.region as string}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Solo</p>
              <p className="font-medium capitalize">{soilLabels[conditions.soilType as string] ?? conditions.soilType as string}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Declive</p>
              <p className="font-medium">{conditions.slope as number}%</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Exposição</p>
              <p className="font-medium">{conditions.aspect as string}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Precipitação</p>
              <p className="font-medium">{conditions.annualRainfall as number} mm/ano</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Temp. média</p>
              <p className="font-medium">{conditions.avgTemp as number} °C</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Risco incêndio</p>
              <p className="font-medium capitalize">{conditions.fireRisk as string}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Regadio</p>
              <p className="font-medium">{conditions.irrigationAvailable ? "Sim" : "Não"}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            {conditions.ren && <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-200">REN</Badge>}
            {conditions.rea && <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">RAN</Badge>}
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <div>
        <h2 className="font-serif text-xl font-bold text-foreground mb-4">
          {results.length} Culturas Recomendadas
        </h2>
        <div className="space-y-4">
          {results.map((r, i) => {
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
                      <div className="flex flex-col md:flex-row md:items-center gap-2 mb-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold text-foreground">
                              <Link href={`/catalogo/${r.crop.id}`} className="hover:text-primary transition-colors">
                                {r.crop.name}
                              </Link>
                            </h3>
                            <Badge variant="outline" className="text-xs">
                              {typeLabels[r.crop.type] ?? r.crop.type}
                            </Badge>
                            <span className={`text-xs font-semibold ${config.color}`}>
                              {config.label}
                            </span>
                            {r.restrictedByLegislation && (
                              <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-200">
                                Condicionante Legal
                              </Badge>
                            )}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-2xl font-bold text-foreground">{Math.round(r.score)}%</p>
                          <p className="text-xs text-muted-foreground">adequação</p>
                        </div>
                      </div>

                      {/* Score bar */}
                      <div className="h-2 w-full bg-black/10 rounded-full mb-3 overflow-hidden">
                        <div
                          className={`h-2 rounded-full transition-all ${config.bar}`}
                          style={{ width: `${r.score}%` }}
                        />
                      </div>

                      <p className="text-sm text-foreground mb-3">{r.justification}</p>

                      {/* Mini attributes */}
                      <div className="flex flex-wrap gap-3 mb-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Flame className="w-3.5 h-3.5 text-orange-400" />
                          Fogo: {resistanceLabel[r.crop.fireResistance] ?? r.crop.fireResistance}
                        </span>
                        <span className="flex items-center gap-1">
                          <Droplets className="w-3.5 h-3.5 text-blue-400" />
                          Seca: {resistanceLabel[r.crop.droughtTolerance] ?? r.crop.droughtTolerance}
                        </span>
                        <span className="flex items-center gap-1">
                          <TrendingUp className="w-3.5 h-3.5 text-green-500" />
                          Pot. Económico: {resistanceLabel[r.crop.economicPotential] ?? r.crop.economicPotential}
                        </span>
                      </div>

                      {/* Caveats */}
                      {r.caveats && r.caveats.length > 0 && (
                        <div className="space-y-1.5">
                          {r.caveats.map((caveat, j) => (
                            <div key={j} className="flex items-start gap-2 text-xs text-amber-700">
                              <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                              <span>{caveat}</span>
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
    </div>
  );
}
