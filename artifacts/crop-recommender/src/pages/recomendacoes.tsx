import { Link } from "wouter";
import { useListRecommendations, useDeleteRecommendation, getListRecommendationsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { History, ArrowRight, Trash2, AlertTriangle, Droplets } from "lucide-react";

const regionLabels: Record<string, string> = {
  norte: "Norte",
  centro: "Centro",
  alentejo: "Alentejo",
  algarve: "Algarve",
  ribatejo: "Ribatejo",
  beira_interior: "Beira Interior",
  tras_os_montes: "Trás-os-Montes",
};

const fireRiskColors: Record<string, string> = {
  baixo: "bg-green-100 text-green-700",
  medio: "bg-amber-100 text-amber-700",
  alto: "bg-orange-100 text-orange-700",
  muito_alto: "bg-red-100 text-red-700",
};
const fireRiskLabels: Record<string, string> = {
  baixo: "Baixo",
  medio: "Médio",
  alto: "Alto",
  muito_alto: "Muito Alto",
};

export default function Recomendacoes() {
  const { data: recs, isLoading } = useListRecommendations();
  const deleteMutation = useDeleteRecommendation();
  const queryClient = useQueryClient();

  const handleDelete = (id: number) => {
    deleteMutation.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListRecommendationsQueryKey() });
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Recomendações</h1>
          <p className="text-muted-foreground mt-1">Histórico de análises realizadas</p>
        </div>
        <Link href="/recomendar">
          <Button>Nova Recomendação</Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : !recs || recs.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-border rounded-2xl">
          <History className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-40" />
          <h3 className="font-semibold text-foreground mb-2">Nenhuma recomendação ainda</h3>
          <p className="text-muted-foreground text-sm mb-6">
            Preencha as condições da sua parcela para obter a sua primeira recomendação.
          </p>
          <Link href="/recomendar">
            <Button>Obter Recomendação</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {recs.map((rec) => {
            const conditions = rec.conditions as Record<string, unknown>;
            const results = rec.results as Array<{ crop: { name: string }; score: number; suitabilityLabel: string }>;
            const topResults = results.slice(0, 3);
            const date = new Date(rec.createdAt);
            return (
              <Card key={rec.id} className="border-border hover:border-primary/30 transition-colors">
                <CardContent className="p-5">
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <h3 className="font-semibold text-foreground">
                          {rec.plotName ?? `Parcela sem nome`}
                        </h3>
                        <Badge
                          variant="outline"
                          className={`text-xs ${fireRiskColors[conditions.fireRisk as string] ?? ""}`}
                        >
                          <AlertTriangle className="w-3 h-3 mr-1" />
                          Fogo {fireRiskLabels[conditions.fireRisk as string] ?? conditions.fireRisk as string}
                        </Badge>
                        {conditions.irrigationAvailable && (
                          <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700">
                            <Droplets className="w-3 h-3 mr-1" /> Regadio
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mb-3">
                        {regionLabels[conditions.region as string] ?? conditions.region as string} •{" "}
                        {conditions.soilType as string} • {conditions.slope as number}% declive •{" "}
                        {date.toLocaleDateString("pt-PT", { day: "2-digit", month: "long", year: "numeric" })}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {topResults.map((r, i) => (
                          <div key={i} className="flex items-center gap-1.5 px-2.5 py-1 bg-muted rounded-full text-xs">
                            <span className="w-4 h-4 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center font-bold">
                              {i + 1}
                            </span>
                            <span className="font-medium text-foreground truncate max-w-[120px]">{r.crop?.name}</span>
                            <span className="text-muted-foreground">{Math.round(r.score)}%</span>
                          </div>
                        ))}
                        {results.length > 3 && (
                          <span className="px-2.5 py-1 bg-muted rounded-full text-xs text-muted-foreground">
                            +{results.length - 3} mais
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-destructive h-8 w-8"
                        onClick={() => handleDelete(rec.id)}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                      <Link href={`/recomendacoes/${rec.id}`}>
                        <Button variant="outline" size="sm" className="gap-2">
                          Ver detalhes <ArrowRight className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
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
