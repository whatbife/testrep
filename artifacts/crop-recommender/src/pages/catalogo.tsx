import { useState } from "react";
import { Link } from "wouter";
import { useListCrops } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Flame, Droplets, TrendingUp } from "lucide-react";
import type { Crop } from "@workspace/api-client-react";

const typeLabels: Record<string, string> = {
  agricola: "Agrícola",
  florestal: "Florestal",
  pastagem: "Pastagem",
  horticola: "Hortícola",
};

const resistanceColors: Record<string, string> = {
  baixa: "bg-red-100 text-red-700",
  media: "bg-amber-100 text-amber-700",
  alta: "bg-green-100 text-green-700",
  muito_alta: "bg-emerald-100 text-emerald-700",
};

const resistanceLabel: Record<string, string> = {
  baixa: "Baixa",
  media: "Média",
  alta: "Alta",
  muito_alta: "Muito Alta",
};

const potentialColors: Record<string, string> = {
  baixo: "text-muted-foreground",
  medio: "text-amber-600",
  alto: "text-green-600",
  muito_alto: "text-emerald-700 font-semibold",
};

function CropCard({ crop }: { crop: Crop }) {
  return (
    <Link href={`/catalogo/${crop.id}`}>
      <Card className="border-border hover:border-primary/40 hover:shadow-md transition-all cursor-pointer h-full">
        <CardContent className="p-5 flex flex-col h-full">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground truncate">{crop.name}</h3>
              {crop.scientificName && (
                <p className="text-xs text-muted-foreground italic truncate">{crop.scientificName}</p>
              )}
            </div>
            <Badge variant="outline" className="shrink-0 text-xs">
              {typeLabels[crop.type] ?? crop.type}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">{crop.description}</p>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1 text-muted-foreground">
                <Flame className="w-3.5 h-3.5" /> Resistência ao fogo
              </span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${resistanceColors[crop.fireResistance] ?? ""}`}>
                {resistanceLabel[crop.fireResistance] ?? crop.fireResistance}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1 text-muted-foreground">
                <Droplets className="w-3.5 h-3.5" /> Tolerância à seca
              </span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${resistanceColors[crop.droughtTolerance] ?? ""}`}>
                {resistanceLabel[crop.droughtTolerance] ?? crop.droughtTolerance}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1 text-muted-foreground">
                <TrendingUp className="w-3.5 h-3.5" /> Potencial económico
              </span>
              <span className={`text-xs font-medium capitalize ${potentialColors[crop.economicPotential] ?? ""}`}>
                {resistanceLabel[crop.economicPotential] ?? crop.economicPotential}
              </span>
            </div>
          </div>
          {crop.subsidyEligible && (
            <div className="mt-3 pt-3 border-t border-border">
              <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full font-medium">
                Elegível para apoios PDR/PEPAC
              </span>
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}

export default function Catalogo() {
  const { data: crops, isLoading } = useListCrops();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("todos");
  const [fireFilter, setFireFilter] = useState("todos");
  const [droughtFilter, setDroughtFilter] = useState("todos");

  const filtered = (crops ?? []).filter((c) => {
    const matchesSearch =
      !search ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.category.toLowerCase().includes(search.toLowerCase()) ||
      (c.scientificName ?? "").toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === "todos" || c.type === typeFilter;
    const matchesFire = fireFilter === "todos" || c.fireResistance === fireFilter;
    const matchesDrought = droughtFilter === "todos" || c.droughtTolerance === droughtFilter;
    return matchesSearch && matchesType && matchesFire && matchesDrought;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-foreground">Catálogo de Culturas</h1>
        <p className="text-muted-foreground mt-1">
          {crops ? `${crops.length} culturas e espécies disponíveis` : "A carregar..."}
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Pesquisar cultura ou espécie..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os tipos</SelectItem>
            <SelectItem value="agricola">Agrícola</SelectItem>
            <SelectItem value="florestal">Florestal</SelectItem>
            <SelectItem value="pastagem">Pastagem</SelectItem>
            <SelectItem value="horticola">Hortícola</SelectItem>
          </SelectContent>
        </Select>
        <Select value={fireFilter} onValueChange={setFireFilter}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Resist. Fogo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Resist. ao fogo</SelectItem>
            <SelectItem value="muito_alta">Muito Alta</SelectItem>
            <SelectItem value="alta">Alta</SelectItem>
            <SelectItem value="media">Média</SelectItem>
            <SelectItem value="baixa">Baixa</SelectItem>
          </SelectContent>
        </Select>
        <Select value={droughtFilter} onValueChange={setDroughtFilter}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Toler. Seca" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Toler. à seca</SelectItem>
            <SelectItem value="muito_alta">Muito Alta</SelectItem>
            <SelectItem value="alta">Alta</SelectItem>
            <SelectItem value="media">Média</SelectItem>
            <SelectItem value="baixa">Baixa</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} className="h-52 rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Search className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="font-medium">Nenhuma cultura encontrada</p>
          <p className="text-sm mt-1">Tente ajustar os filtros de pesquisa</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((crop) => (
            <CropCard key={crop.id} crop={crop} />
          ))}
        </div>
      )}
    </div>
  );
}
