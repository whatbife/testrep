import { Crop } from "@workspace/db";

interface PlotConditions {
  soilType: string;
  region: string;
  slope: number;
  aspect: string;
  altitude: number;
  annualRainfall: number;
  avgTemp: number;
  irrigationAvailable: boolean;
  fireRisk: string;
  pdmRestrictions?: string | null;
  ren?: boolean;
  rea?: boolean;
  notes?: string | null;
}

interface RecommendedCrop {
  crop: Crop;
  score: number;
  suitabilityLabel: string;
  justification: string;
  caveats: string[];
  restrictedByLegislation: boolean;
}

function getSuitabilityLabel(score: number): string {
  if (score >= 80) return "muito_adequada";
  if (score >= 60) return "adequada";
  if (score >= 40) return "moderadamente_adequada";
  return "pouco_adequada";
}

export function computeRecommendations(
  crops: Crop[],
  conditions: PlotConditions
): RecommendedCrop[] {
  const results: RecommendedCrop[] = [];

  for (const crop of crops) {
    let score = 100;
    const caveats: string[] = [];
    let restrictedByLegislation = false;

    // Altitude constraint (FAO GAEZ / ICNF ranges)
    const minAlt = (crop as Crop & { minAltitude?: number }).minAltitude ?? 0;
    const maxAlt = (crop as Crop & { maxAltitude?: number }).maxAltitude ?? 1500;
    if (conditions.altitude < minAlt) {
      score -= 20;
      caveats.push(`Altitude (${conditions.altitude} m) abaixo do mínimo recomendado (${minAlt} m)`);
    } else if (conditions.altitude > maxAlt) {
      const excess = conditions.altitude - maxAlt;
      score -= Math.min(30, Math.round(excess / 50) * 5);
      caveats.push(`Altitude (${conditions.altitude} m) acima do máximo recomendado (${maxAlt} m)`);
    }

    // Slope constraint
    if (conditions.slope > crop.maxSlope) {
      const excess = conditions.slope - crop.maxSlope;
      score -= Math.min(40, excess * 2);
      caveats.push(`Declive (${conditions.slope}%) superior ao máximo recomendado (${crop.maxSlope}%)`);
    }

    // Rainfall
    const effectiveRainfall = conditions.irrigationAvailable
      ? Math.max(conditions.annualRainfall, crop.minRainfall)
      : conditions.annualRainfall;

    if (effectiveRainfall < crop.minRainfall) {
      const deficit = crop.minRainfall - effectiveRainfall;
      score -= Math.min(35, deficit / 10);
      caveats.push(`Precipitação insuficiente (${conditions.annualRainfall} mm/ano, mínimo: ${crop.minRainfall} mm)`);
    } else if (conditions.annualRainfall > crop.maxRainfall) {
      score -= 10;
      caveats.push(`Precipitação excessiva pode causar problemas sanitários`);
    }

    // Temperature
    if (conditions.avgTemp < crop.minTemp) {
      score -= 25;
      caveats.push(`Temperatura média (${conditions.avgTemp}°C) abaixo do mínimo recomendado (${crop.minTemp}°C)`);
    } else if (conditions.avgTemp > crop.maxTemp) {
      score -= 20;
      caveats.push(`Temperatura média (${conditions.avgTemp}°C) acima do máximo recomendado (${crop.maxTemp}°C)`);
    }

    // Soil type compatibility
    const soilTypes = crop.soilTypes as string[];
    if (!soilTypes.includes(conditions.soilType) && !soilTypes.includes("todos")) {
      score -= 20;
      caveats.push(`Tipo de solo (${conditions.soilType}) não é o mais indicado para esta cultura`);
    }

    // Aspect/exposure compatibility
    const aspects = crop.aspects as string[];
    if (!aspects.includes(conditions.aspect) && !aspects.includes("todos") && conditions.aspect !== "plano") {
      score -= 10;
      caveats.push(`Exposição ${conditions.aspect} não é ideal para esta cultura`);
    }

    // Fire risk
    if (conditions.fireRisk === "alto" || conditions.fireRisk === "muito_alto") {
      if (crop.fireResistance === "baixa") {
        score -= 30;
        caveats.push(`Risco de incêndio ${conditions.fireRisk} — esta cultura tem resistência ao fogo baixa`);
      } else if (crop.fireResistance === "media") {
        score -= 15;
        caveats.push(`Risco de incêndio ${conditions.fireRisk} — considerar gestão de combustível`);
      }
    } else if (conditions.fireRisk === "medio" && crop.fireResistance === "baixa") {
      score -= 10;
      caveats.push(`Risco de incêndio médio — gestão preventiva recomendada`);
    }

    // Irrigation bonus
    if (conditions.irrigationAvailable && crop.droughtTolerance === "baixa") {
      score += 5;
    }

    // REN restriction
    if (conditions.ren) {
      if (crop.type === "agricola" || crop.type === "horticola") {
        caveats.push(`Parcela em REN — verificar compatibilidade com o uso agrícola previsto`);
        restrictedByLegislation = true;
        score -= 10;
      }
    }

    // REA restriction
    if (conditions.rea) {
      if (crop.type === "florestal") {
        score -= 15;
        caveats.push(`Parcela em RAN — florestação pode estar restrita`);
        restrictedByLegislation = true;
      }
    }

    // PDM restrictions
    if (conditions.pdmRestrictions && conditions.pdmRestrictions.trim().length > 0) {
      caveats.push(`Verificar condicionantes PDM/PMOT: ${conditions.pdmRestrictions}`);
      restrictedByLegislation = true;
      score -= 5;
    }

    // Legislation notes from the crop itself
    if (crop.legislationNotes) {
      caveats.push(crop.legislationNotes);
    }

    score = Math.max(0, Math.min(100, score));

    // Build justification
    const positives: string[] = [];
    if (score >= 70) positives.push("condições edafoclimáticas favoráveis");
    if (conditions.irrigationAvailable) positives.push("rega disponível amplia o potencial produtivo");
    if ((crop.soilTypes as string[]).includes(conditions.soilType)) positives.push(`solo ${conditions.soilType} adequado`);
    if (["alta", "muito_alta"].includes(crop.fireResistance)) positives.push("boa resistência ao fogo");
    if (["alta", "muito_alta"].includes(crop.droughtTolerance)) positives.push("tolerância à seca adequada para a região");
    if (crop.subsidyEligible) positives.push("elegível para apoios do PDR/PEPAC");

    const justification = positives.length > 0
      ? `Cultura ${getSuitabilityLabel(score).replace(/_/g, " ")} para as condições indicadas. ${positives.join(", ")}.`
      : `Adequação ${getSuitabilityLabel(score).replace(/_/g, " ")} considerando as condições da parcela.`;

    results.push({
      crop,
      score,
      suitabilityLabel: getSuitabilityLabel(score),
      justification,
      caveats,
      restrictedByLegislation,
    });
  }

  return results.sort((a, b) => b.score - a.score).slice(0, 15);
}
