import { Link } from "wouter";
import { useState, useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useGetRecommendationSummary, useGetCropStats } from "@workspace/api-client-react";
import { Sprout, Trees, ClipboardList, Map, TrendingUp, AlertTriangle, Droplets } from "lucide-react";
import confetti from "canvas-confetti";

function useEasterEgg() {
  const timestamps = useRef<{ r?: number; c?: number }>({});
  const [triggered, setTriggered] = useState(false);

  const fire = useCallback(() => {
    setTriggered(true);
    const end = Date.now() + 2200;
    const colors = ["#4ade80", "#facc15", "#f87171", "#60a5fa", "#c084fc", "#fb923c"];
    const burst = () => {
      confetti({
        particleCount: 14,
        angle: 60,
        spread: 70,
        origin: { x: 0 },
        colors,
      });
      confetti({
        particleCount: 14,
        angle: 120,
        spread: 70,
        origin: { x: 1 },
        colors,
      });
      if (Date.now() < end) requestAnimationFrame(burst);
    };
    burst();
  }, []);

  const clickR = useCallback(() => {
    const now = Date.now();
    timestamps.current.r = now;
    if (timestamps.current.c && now - timestamps.current.c < 2000) {
      timestamps.current = {};
      fire();
    }
  }, [fire]);

  const clickC = useCallback(() => {
    const now = Date.now();
    timestamps.current.c = now;
    if (timestamps.current.r && now - timestamps.current.r < 2000) {
      timestamps.current = {};
      fire();
    }
  }, [fire]);

  const dismiss = useCallback(() => setTriggered(false), []);

  return { clickR, clickC, triggered, dismiss };
}

export default function Home() {
  const { data: summary } = useGetRecommendationSummary();
  const { data: cropStats } = useGetCropStats();
  const { clickR, clickC, triggered, dismiss } = useEasterEgg();

  useEffect(() => {
    if (!triggered) return;
    const t = setTimeout(dismiss, 4000);
    return () => clearTimeout(t);
  }, [triggered, dismiss]);

  const typeLabels: Record<string, string> = {
    agricola: "Agrícola",
    florestal: "Florestal",
    pastagem: "Pastagem",
    horticola: "Hortícola",
  };

  return (
    <div className="space-y-10">
      {/* Easter egg popup */}
      {triggered && (
        <div
          onClick={dismiss}
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ pointerEvents: "auto" }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-2xl px-10 py-8 text-center animate-in zoom-in-75 duration-300"
            style={{ border: "2px solid #4ade80" }}
          >
            <p className="text-5xl mb-2">🌱</p>
            <p
              className="font-bold tracking-widest text-2xl"
              style={{ fontFamily: "monospace", color: "#16a34a" }}
            >
              whatbife
            </p>
          </div>
        </div>
      )}

      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl bg-primary px-8 py-12 text-primary-foreground">
        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center gap-2 mb-4 opacity-80">
            <Sprout className="w-5 h-5" />
            <span className="text-sm font-medium tracking-wide uppercase">Portugal Agrícola</span>
          </div>
          <h1 className="font-serif text-4xl md:text-5xl font-bold leading-tight mb-4">
            <span onClick={clickR} style={{ cursor: "inherit" }}>R</span>ecomendador<br />de <span onClick={clickC} style={{ cursor: "inherit" }}>C</span>ulturas
          </h1>
          <p className="text-primary-foreground/80 text-lg mb-8 leading-relaxed">
            Descubra quais as culturas e espécies florestais mais adequadas à sua exploração,
            considerando o solo, clima, declive, exposição, risco de incêndio e condicionantes legais.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/recomendar">
              <Button size="lg" variant="secondary" className="font-semibold shadow-lg">
                Obter Recomendação
              </Button>
            </Link>
            <Link href="/catalogo">
              <Button size="lg" variant="outline" className="border-primary-foreground/30 text-primary-foreground bg-transparent hover:bg-primary-foreground/10">
                Ver Catálogo
              </Button>
            </Link>
          </div>
        </div>
        <div className="absolute right-0 top-0 h-full w-1/3 opacity-10">
          <Trees className="absolute right-8 top-8 w-48 h-48 text-primary-foreground" />
        </div>
      </div>

      {/* Stats Row */}
      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-border">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <ClipboardList className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{summary.totalRecommendations}</p>
                  <p className="text-xs text-muted-foreground">Recomendações</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{summary.constraintFrequency?.highFireRisk ?? 0}</p>
                  <p className="text-xs text-muted-foreground">Risco Incêndio Alto</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                  <Droplets className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{summary.constraintFrequency?.irrigatedPlots ?? 0}</p>
                  <p className="text-xs text-muted-foreground">Com Regadio</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{summary.constraintFrequency?.renPlots ?? 0}</p>
                  <p className="text-xs text-muted-foreground">Parcelas REN</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* How it works */}
      <div>
        <h2 className="font-serif text-2xl font-bold text-foreground mb-6">Como funciona</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: "01",
              title: "Descreva a sua parcela",
              desc: "Indique o tipo de solo, região, declive, exposição, precipitação, temperatura e outras condicionantes.",
              icon: Map,
            },
            {
              step: "02",
              title: "Análise automática",
              desc: "O sistema analisa as condições face a dezenas de culturas e espécies florestais, ponderando risco de incêndio, legislação e potencial económico.",
              icon: TrendingUp,
            },
            {
              step: "03",
              title: "Recomendações ordenadas",
              desc: "Recebe uma lista ordenada por adequação, com justificação, ressalvas e informação sobre elegibilidade para apoios.",
              icon: ClipboardList,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.step} className="border-border">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm shrink-0">
                      {item.step}
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-2">{item.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Crop stats by type */}
      {cropStats && cropStats.length > 0 && (
        <div>
          <h2 className="font-serif text-2xl font-bold text-foreground mb-6">Catálogo de Culturas</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {cropStats.map((stat) => (
              <Link key={stat.type} href={`/catalogo?tipo=${stat.type}`}>
                <Card className="border-border hover:border-primary/40 transition-colors cursor-pointer">
                  <CardContent className="p-5 text-center">
                    <p className="text-3xl font-bold text-primary mb-1">{stat.count}</p>
                    <p className="text-sm font-medium text-foreground">{typeLabels[stat.type] ?? stat.type}</p>
                    <p className="text-xs text-muted-foreground mt-1 truncate">ex: {stat.topCrop}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Top recommended crops */}
      {summary && summary.topCrops && summary.topCrops.length > 0 && (
        <div>
          <h2 className="font-serif text-2xl font-bold text-foreground mb-6">Culturas mais recomendadas</h2>
          <div className="space-y-3">
            {summary.topCrops.map((crop, i) => (
              <div key={crop.cropName} className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card">
                <div className="w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm flex items-center justify-center shrink-0">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground truncate">{crop.cropName}</p>
                  <p className="text-xs text-muted-foreground">{crop.recommendationCount} recomendação(ões)</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-primary">{crop.avgScore}%</p>
                  <p className="text-xs text-muted-foreground">adequação</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CTA bottom */}
      <div className="rounded-2xl border border-primary/20 bg-primary/5 p-8 text-center">
        <Trees className="w-10 h-10 text-primary mx-auto mb-4" />
        <h3 className="font-serif text-2xl font-bold text-foreground mb-2">Pronto para começar?</h3>
        <p className="text-muted-foreground mb-6">Preencha as condições da sua parcela e obtenha recomendações personalizadas.</p>
        <Link href="/recomendar">
          <Button size="lg" className="font-semibold">
            Iniciar Recomendação
          </Button>
        </Link>
      </div>
    </div>
  );
}
