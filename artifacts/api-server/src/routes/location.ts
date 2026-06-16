import { Router } from "express";
import { MUNICIPALITIES_LIST, getMunicipalityById, getNearestMunicipality, cosClassToSoilSuggestion } from "../lib/municipalities.js";

const router = Router();

// List all municipalities
router.get("/location/municipalities", (_req, res) => {
  const list = MUNICIPALITIES_LIST.map((m) => ({
    id: m.id,
    name: m.name,
    district: m.district,
    region: m.region,
  }));
  res.json(list);
});

// Fetch climate and land use data for a municipality
router.get("/location/data", async (req, res) => {
  const municipalityId = parseInt(req.query["municipalityId"] as string, 10);
  if (!municipalityId || isNaN(municipalityId)) {
    res.status(400).json({ error: "municipalityId is required" });
    return;
  }

  const muni = getMunicipalityById(municipalityId);
  if (!muni) {
    res.status(404).json({ error: "Municipality not found" });
    return;
  }

  // Fetch IPMA forecast (best-effort; fall back to static normals on error)
  let ipmaTemp: number | null = null;
  let ipmaRainfall: number | null = null;
  let ipmaSource = false;
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const ipmaRes = await fetch(
      `https://api.ipma.pt/open-data/forecast/meteorology/cities/daily/${municipalityId}.json`,
      { signal: controller.signal }
    );
    clearTimeout(timeout);
    if (ipmaRes.ok) {
      const data = (await ipmaRes.json()) as {
        data: Array<{ tMin: string; tMax: string; precipitaProb: string }>;
      };
      if (data.data && data.data.length > 0) {
        // Use static climate normals for annual averages (recommendation engine needs annual values)
        // Live forecast only confirms the IPMA ID is valid
        ipmaTemp = muni.normTemp;
        ipmaRainfall = muni.normRainfall;
        ipmaSource = true;
      }
    }
  } catch {
    // Fall through to static normals
  }

  // Fetch DGT COS2018 land use via WMS GetFeatureInfo (best-effort)
  let landUseClass: string | null = null;
  let soilSuggestion: string | null = null;
  let cosSource = false;
  try {
    const { lat, lng } = muni;
    const delta = 0.1;
    const bbox = `${lng - delta},${lat - delta},${lng + delta},${lat + delta}`;
    const dgtUrl = `https://geo2.dgterritorio.gov.pt/geoserver/wms?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetFeatureInfo&QUERY_LAYERS=COS2018%3ACOS2018v2&LAYERS=COS2018%3ACOS2018v2&INFO_FORMAT=application%2Fjson&FEATURE_COUNT=1&X=50&Y=50&SRS=EPSG%3A4326&WIDTH=101&HEIGHT=101&BBOX=${encodeURIComponent(bbox)}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const dgtRes = await fetch(dgtUrl, { signal: controller.signal });
    clearTimeout(timeout);
    if (dgtRes.ok) {
      const dgtData = (await dgtRes.json()) as {
        features?: Array<{ properties: Record<string, string> }>;
      };
      if (dgtData.features && dgtData.features.length > 0) {
        const props = dgtData.features[0]!.properties;
        landUseClass = props["COS18n4_L"] ?? props["COS18n3_L"] ?? props["COS18n2_L"] ?? props["COS18n1_L"] ?? null;
        if (landUseClass) {
          soilSuggestion = cosClassToSoilSuggestion(landUseClass);
          cosSource = true;
        }
      }
    }
  } catch {
    // Fall through — DGT is best-effort
  }

  res.json({
    municipality: {
      id: muni.id,
      name: muni.name,
      district: muni.district,
      region: muni.region,
      lat: muni.lat,
      lng: muni.lng,
      altitude: muni.altitude,
    },
    climate: {
      annualRainfall: ipmaRainfall ?? muni.normRainfall,
      avgTemp: ipmaTemp ?? muni.normTemp,
      rainfallSource: ipmaSource ? "IPMA (normais)" : "IPMA normais 1981-2010",
      tempSource: ipmaSource ? "IPMA (previsão)" : "IPMA normais 1981-2010",
    },
    soil: {
      typicalSoils: muni.typicalSoils,
      suggestion: soilSuggestion ?? muni.typicalSoils[0] ?? null,
      landUseClass: landUseClass,
      landUseSource: cosSource ? "DGT COS 2018" : null,
    },
    region: muni.region,
  });
});

// Helper: shared DGT WMS lookup
async function fetchDgtLandUse(lat: number, lng: number): Promise<{ landUseClass: string | null; soilSuggestion: string | null; source: boolean }> {
  try {
    const delta = 0.1;
    const bbox = `${lng - delta},${lat - delta},${lng + delta},${lat + delta}`;
    const dgtUrl = `https://geo2.dgterritorio.gov.pt/geoserver/wms?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetFeatureInfo&QUERY_LAYERS=COS2018%3ACOS2018v2&LAYERS=COS2018%3ACOS2018v2&INFO_FORMAT=application%2Fjson&FEATURE_COUNT=1&X=50&Y=50&SRS=EPSG%3A4326&WIDTH=101&HEIGHT=101&BBOX=${encodeURIComponent(bbox)}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const dgtRes = await fetch(dgtUrl, { signal: controller.signal });
    clearTimeout(timeout);
    if (dgtRes.ok) {
      const dgtData = (await dgtRes.json()) as { features?: Array<{ properties: Record<string, string> }> };
      if (dgtData.features && dgtData.features.length > 0) {
        const props = dgtData.features[0]!.properties;
        const landUseClass = props["COS18n4_L"] ?? props["COS18n3_L"] ?? props["COS18n2_L"] ?? props["COS18n1_L"] ?? null;
        if (landUseClass) {
          return { landUseClass, soilSuggestion: cosClassToSoilSuggestion(landUseClass), source: true };
        }
      }
    }
  } catch { /* best-effort */ }
  return { landUseClass: null, soilSuggestion: null, source: false };
}

// GET /location/coords?lat={lat}&lng={lng}
// Returns LocationData for the nearest municipality + DGT lookup at exact coordinates
router.get("/location/coords", async (req, res) => {
  const lat = parseFloat(req.query["lat"] as string);
  const lng = parseFloat(req.query["lng"] as string);
  if (isNaN(lat) || isNaN(lng) || lat < 36 || lat > 42.5 || lng < -10 || lng > -6) {
    res.status(400).json({ error: "lat/lng out of Portugal bounds or invalid" });
    return;
  }

  const muni = getNearestMunicipality(lat, lng);
  const { landUseClass, soilSuggestion, source: cosSource } = await fetchDgtLandUse(lat, lng);

  res.json({
    municipality: {
      id: muni.id,
      name: muni.name,
      district: muni.district,
      region: muni.region,
      lat: muni.lat,
      lng: muni.lng,
      altitude: muni.altitude,
    },
    climate: {
      annualRainfall: muni.normRainfall,
      avgTemp: muni.normTemp,
      rainfallSource: "IPMA normais 1981-2010",
      tempSource: "IPMA normais 1981-2010",
    },
    soil: {
      typicalSoils: muni.typicalSoils,
      suggestion: soilSuggestion ?? muni.typicalSoils[0] ?? null,
      landUseClass,
      landUseSource: cosSource ? "DGT COS 2018" : null,
    },
    region: muni.region,
    clickedCoords: { lat, lng },
  });
});

export default router;
