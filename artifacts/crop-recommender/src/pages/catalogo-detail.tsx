import { useRoute, Link } from "wouter";
import { useGetCrop, getGetCropQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Flame, Droplets, TrendingUp, Thermometer, CloudRain, AlertCircle, CheckCircle } from "lucide-react";

const resistanceLabel: Record<string, string> = {
  baixa: "Baixa",
  media: "Média",
  alta: "Alta",
  muito_alta: "Muito Alta",
};
const resistanceColors: Record<string, string> = {
  baixa: "bg-red-100 text-red-700 border-red-200",
  media: "bg-amber-100 text-amber-700 border-amber-200",
  alta: "bg-green-100 text-green-700 border-green-200",
  muito_alta: "bg-emerald-100 text-emerald-700 border-emerald-200",
};
const typeLabels: Record<string, string> = {
  agricola: "Agrícola",
  florestal: "Florestal",
  pastagem: "Pastagem",
  horticola: "Hortícola",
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
  granItico: "Granítico",
  todos: "Todos",
};

export default function CatalogoDetail() {
  const [match, params] = useRoute("/catalogo/:id");
  const id = match ? parseInt(params.id, 10) : 0;
  const { data: crop, isLoading } = useGetCrop(id, {
    query: { enabled: !!id, queryKey: getGetCropQueryKey(id) },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (!crop) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">Cultura não encontrada.</p>
        <Link href="/catalogo">
          <Button variant="outline" className="mt-4">Voltar ao Catálogo</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/catalogo">
          <Button variant="ghost" size="sm" className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Catálogo
          </Button>
        </Link>
      </div>

      {/* Header */}
      <div className="rounded-2xl bg-primary/5 border border-primary/20 p-8">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline">{typeLabels[crop.type] ?? crop.type}</Badge>
              <Badge variant="outline">{crop.category}</Badge>
              {crop.subsidyEligible && (
                <Badge className="bg-blue-100 text-blue-700 border-blue-200 font-normal">
                  PDR/PEPAC
                </Badge>
              )}
            </div>
            <h1 className="font-serif text-3xl font-bold text-foreground">{crop.name}</h1>
            {crop.scientificName && (
              <p className="text-muted-foreground italic mt-1">{crop.scientificName}</p>
            )}
          </div>
          <Link href="/recomendar">
            <Button>Obter Recomendação</Button>
          </Link>
        </div>
        <p className="text-muted-foreground mt-4 leading-relaxed max-w-2xl">{crop.description}</p>
      </div>

      {/* Tolerances */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <Flame className="w-4 h-4 text-orange-500" />
              <span className="text-sm font-medium text-foreground">Resistência ao Fogo</span>
            </div>
            <span className={`px-3 py-1.5 rounded-full text-sm font-medium border ${resistanceColors[crop.fireResistance] ?? ""}`}>
              {resistanceLabel[crop.fireResistance] ?? crop.fireResistance}
            </span>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <Droplets className="w-4 h-4 text-blue-500" />
              <span className="text-sm font-medium text-foreground">Tolerância à Seca</span>
            </div>
            <span className={`px-3 py-1.5 rounded-full text-sm font-medium border ${resistanceColors[crop.droughtTolerance] ?? ""}`}>
              {resistanceLabel[crop.droughtTolerance] ?? crop.droughtTolerance}
            </span>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-4 h-4 text-green-500" />
              <span className="text-sm font-medium text-foreground">Potencial Económico</span>
            </div>
            <span className={`px-3 py-1.5 rounded-full text-sm font-medium border ${resistanceColors[crop.economicPotential] ?? ""}`}>
              {resistanceLabel[crop.economicPotential] ?? crop.economicPotential}
            </span>
          </CardContent>
        </Card>
      </div>

      {/* Climate requirements */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Requisitos Climáticos e Topográficos</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
              <CloudRain className="w-4 h-4" />
              <span className="text-xs">Precipitação</span>
            </div>
            <p className="font-semibold text-foreground">{crop.minRainfall} – {crop.maxRainfall} mm/ano</p>
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
              <Thermometer className="w-4 h-4" />
              <span className="text-xs">Temperatura</span>
            </div>
            <p className="font-semibold text-foreground">{crop.minTemp} – {crop.maxTemp} °C</p>
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
              <span className="text-xs">Declive máx.</span>
            </div>
            <p className="font-semibold text-foreground">{crop.maxSlope}%</p>
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
              <span className="text-xs">Exposições</span>
            </div>
            <p className="font-semibold text-foreground">
              {(crop.aspects as string[]).includes("todos") ? "Todas" : (crop.aspects as string[]).join(", ")}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Soil types */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Solos Compatíveis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {(crop.soilTypes as string[]).map((s) => (
              <span key={s} className="px-3 py-1.5 text-sm bg-muted rounded-full text-foreground border border-border">
                {soilLabels[s] ?? s}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Legislation */}
      {crop.legislationNotes && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-5">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-amber-800 mb-1">Condicionantes Legislativas</p>
                <p className="text-sm text-amber-700">{crop.legislationNotes}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {crop.subsidyEligible && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-5">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-blue-800 mb-1">Apoios disponíveis</p>
                <p className="text-sm text-blue-700">
                  Esta cultura é elegível para apoios no âmbito do PDR/PEPAC (Programa de Desenvolvimento Rural / Plano Estratégico da PAC).
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
