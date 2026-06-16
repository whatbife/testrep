export interface Municipality {
  id: number; // IPMA globalIdLocal
  name: string;
  district: string;
  region: string;
  lat: number;
  lng: number;
  // Published IPMA 1981-2010 climate normals
  normRainfall: number; // mm/year
  normTemp: number; // avg annual °C
  // Typical/predominant soil types for the municipality
  typicalSoils: string[];
  altitude: number; // approximate m
}

// IPMA ID format: 1${district2d}${municipalityIndexInDistrict2d}00
// Based on alphabetical ordering within each district (DRE DICOFRE system)
export const MUNICIPALITIES: Municipality[] = [
  // DISTRICT 01 - AVEIRO
  { id: 1010100, name: "Águeda", district: "Aveiro", region: "centro", lat: 40.574, lng: -8.446, normRainfall: 1100, normTemp: 14.5, typicalSoils: ["franco_argiloso", "franco"], altitude: 55 },
  { id: 1010500, name: "Aveiro", district: "Aveiro", region: "centro", lat: 40.641, lng: -8.654, normRainfall: 872, normTemp: 15.1, typicalSoils: ["franco_arenoso", "arenoso"], altitude: 10 },
  { id: 1011300, name: "Oliveira de Azeméis", district: "Aveiro", region: "centro", lat: 40.843, lng: -8.477, normRainfall: 1200, normTemp: 13.5, typicalSoils: ["franco", "franco_argiloso"], altitude: 130 },
  { id: 1011500, name: "Ovar", district: "Aveiro", region: "centro", lat: 40.867, lng: -8.627, normRainfall: 950, normTemp: 14.8, typicalSoils: ["arenoso", "franco_arenoso"], altitude: 15 },

  // DISTRICT 02 - BEJA
  { id: 1020500, name: "Beja", district: "Beja", region: "alentejo", lat: 38.015, lng: -7.863, normRainfall: 557, normTemp: 17.5, typicalSoils: ["argiloso", "franco_argiloso", "calcario"], altitude: 277 },
  { id: 1020600, name: "Castro Verde", district: "Beja", region: "alentejo", lat: 37.698, lng: -8.083, normRainfall: 500, normTemp: 17.8, typicalSoils: ["argiloso", "xistoso"], altitude: 220 },
  { id: 1020800, name: "Ferreira do Alentejo", district: "Beja", region: "alentejo", lat: 38.062, lng: -8.117, normRainfall: 540, normTemp: 17.5, typicalSoils: ["argiloso", "calcario"], altitude: 181 },
  { id: 1021000, name: "Moura", district: "Beja", region: "alentejo", lat: 38.143, lng: -7.448, normRainfall: 530, normTemp: 18.0, typicalSoils: ["argiloso", "calcario", "xistoso"], altitude: 190 },
  { id: 1021100, name: "Odemira", district: "Beja", region: "alentejo", lat: 37.594, lng: -8.633, normRainfall: 590, normTemp: 17.0, typicalSoils: ["xistoso", "franco"], altitude: 90 },
  { id: 1021300, name: "Serpa", district: "Beja", region: "alentejo", lat: 37.945, lng: -7.598, normRainfall: 530, normTemp: 18.0, typicalSoils: ["argiloso", "calcario"], altitude: 230 },
  { id: 1021400, name: "Vidigueira", district: "Beja", region: "alentejo", lat: 38.212, lng: -7.797, normRainfall: 510, normTemp: 18.0, typicalSoils: ["argiloso", "xistoso"], altitude: 185 },

  // DISTRICT 03 - BRAGA
  { id: 1030200, name: "Braga", district: "Braga", region: "norte", lat: 41.545, lng: -8.426, normRainfall: 1124, normTemp: 13.2, typicalSoils: ["franco", "granitico"], altitude: 190 },
  { id: 1030700, name: "Guimarães", district: "Braga", region: "norte", lat: 41.443, lng: -8.296, normRainfall: 1400, normTemp: 13.0, typicalSoils: ["franco", "granitico"], altitude: 175 },
  { id: 1031100, name: "Vila Nova de Famalicão", district: "Braga", region: "norte", lat: 41.405, lng: -8.521, normRainfall: 1250, normTemp: 14.0, typicalSoils: ["franco", "franco_argiloso"], altitude: 80 },
  { id: 1031400, name: "Barcelos", district: "Braga", region: "norte", lat: 41.530, lng: -8.618, normRainfall: 1380, normTemp: 13.5, typicalSoils: ["franco", "franco_arenoso"], altitude: 40 },
  { id: 1030500, name: "Esposende", district: "Braga", region: "norte", lat: 41.534, lng: -8.778, normRainfall: 1437, normTemp: 14.8, typicalSoils: ["franco_arenoso", "arenoso"], altitude: 10 },

  // DISTRICT 04 - BRAGANÇA
  { id: 1040200, name: "Bragança", district: "Bragança", region: "tras_os_montes", lat: 41.806, lng: -6.757, normRainfall: 706, normTemp: 10.6, typicalSoils: ["xistoso", "granitico"], altitude: 700 },
  { id: 1040700, name: "Mirandela", district: "Bragança", region: "tras_os_montes", lat: 41.486, lng: -7.183, normRainfall: 573, normTemp: 14.0, typicalSoils: ["xistoso", "argiloso"], altitude: 250 },
  { id: 1040900, name: "Mogadouro", district: "Bragança", region: "tras_os_montes", lat: 41.338, lng: -6.720, normRainfall: 620, normTemp: 12.5, typicalSoils: ["xistoso", "argiloso"], altitude: 740 },
  { id: 1040300, name: "Carrazeda de Ansiães", district: "Bragança", region: "tras_os_montes", lat: 41.230, lng: -7.289, normRainfall: 580, normTemp: 14.5, typicalSoils: ["xistoso", "argiloso"], altitude: 360 },
  { id: 1041100, name: "Torre de Moncorvo", district: "Bragança", region: "tras_os_montes", lat: 41.175, lng: -7.056, normRainfall: 530, normTemp: 14.8, typicalSoils: ["xistoso", "calcario"], altitude: 450 },

  // DISTRICT 05 - CASTELO BRANCO
  { id: 1050200, name: "Castelo Branco", district: "Castelo Branco", region: "beira_interior", lat: 39.820, lng: -7.491, normRainfall: 614, normTemp: 16.5, typicalSoils: ["xistoso", "franco_argiloso"], altitude: 390 },
  { id: 1050400, name: "Covilhã", district: "Castelo Branco", region: "beira_interior", lat: 40.281, lng: -7.505, normRainfall: 1050, normTemp: 12.0, typicalSoils: ["granitico", "xistoso"], altitude: 700 },
  { id: 1050300, name: "Covilhã", district: "Castelo Branco", region: "beira_interior", lat: 40.281, lng: -7.505, normRainfall: 1050, normTemp: 12.0, typicalSoils: ["granitico", "xistoso"], altitude: 700 },
  { id: 1050600, name: "Fundão", district: "Castelo Branco", region: "beira_interior", lat: 40.137, lng: -7.500, normRainfall: 833, normTemp: 14.5, typicalSoils: ["xistoso", "granitico", "franco_argiloso"], altitude: 480 },

  // DISTRICT 06 - COIMBRA
  { id: 1060300, name: "Coimbra", district: "Coimbra", region: "centro", lat: 40.209, lng: -8.424, normRainfall: 897, normTemp: 15.0, typicalSoils: ["argiloso", "franco_argiloso"], altitude: 75 },
  { id: 1060600, name: "Figueira da Foz", district: "Coimbra", region: "centro", lat: 40.151, lng: -8.859, normRainfall: 820, normTemp: 15.8, typicalSoils: ["arenoso", "franco_arenoso"], altitude: 10 },
  { id: 1061000, name: "Montemor-o-Velho", district: "Coimbra", region: "centro", lat: 40.168, lng: -8.687, normRainfall: 780, normTemp: 15.5, typicalSoils: ["argiloso", "franco_argiloso"], altitude: 30 },
  { id: 1061300, name: "Penela", district: "Coimbra", region: "centro", lat: 40.021, lng: -8.394, normRainfall: 1050, normTemp: 13.5, typicalSoils: ["calcario", "argiloso"], altitude: 330 },

  // DISTRICT 07 - ÉVORA
  { id: 1070500, name: "Évora", district: "Évora", region: "alentejo", lat: 38.572, lng: -7.909, normRainfall: 599, normTemp: 16.5, typicalSoils: ["argiloso", "calcario", "franco_argiloso"], altitude: 309 },
  { id: 1070600, name: "Montemor-o-Novo", district: "Évora", region: "alentejo", lat: 38.648, lng: -8.217, normRainfall: 549, normTemp: 16.8, typicalSoils: ["argiloso", "calcario"], altitude: 240 },
  { id: 1070300, name: "Borba", district: "Évora", region: "alentejo", lat: 38.799, lng: -7.460, normRainfall: 560, normTemp: 17.0, typicalSoils: ["calcario", "argiloso"], altitude: 390 },
  { id: 1070400, name: "Estremoz", district: "Évora", region: "alentejo", lat: 38.841, lng: -7.588, normRainfall: 580, normTemp: 16.5, typicalSoils: ["calcario", "argiloso"], altitude: 425 },
  { id: 1070700, name: "Mora", district: "Évora", region: "alentejo", lat: 38.945, lng: -8.165, normRainfall: 540, normTemp: 17.0, typicalSoils: ["argiloso", "franco_argiloso"], altitude: 120 },
  { id: 1070800, name: "Mourão", district: "Évora", region: "alentejo", lat: 38.359, lng: -7.365, normRainfall: 530, normTemp: 18.0, typicalSoils: ["argiloso", "xistoso"], altitude: 260 },
  { id: 1070900, name: "Portel", district: "Évora", region: "alentejo", lat: 38.305, lng: -7.702, normRainfall: 530, normTemp: 17.5, typicalSoils: ["argiloso", "xistoso"], altitude: 335 },
  { id: 1071000, name: "Redondo", district: "Évora", region: "alentejo", lat: 38.647, lng: -7.538, normRainfall: 560, normTemp: 17.0, typicalSoils: ["calcario", "argiloso"], altitude: 380 },
  { id: 1071100, name: "Reguengos de Monsaraz", district: "Évora", region: "alentejo", lat: 38.425, lng: -7.535, normRainfall: 540, normTemp: 17.5, typicalSoils: ["argiloso", "xistoso"], altitude: 300 },
  { id: 1071400, name: "Vendas Novas", district: "Évora", region: "alentejo", lat: 38.675, lng: -8.458, normRainfall: 560, normTemp: 17.0, typicalSoils: ["argiloso", "franco_argiloso"], altitude: 105 },

  // DISTRICT 08 - FARO
  { id: 1080500, name: "Faro", district: "Faro", region: "algarve", lat: 37.016, lng: -7.935, normRainfall: 421, normTemp: 18.0, typicalSoils: ["argiloso", "calcario", "franco_argiloso"], altitude: 15 },
  { id: 1081100, name: "Portimão", district: "Faro", region: "algarve", lat: 37.138, lng: -8.538, normRainfall: 450, normTemp: 18.5, typicalSoils: ["argiloso", "calcario"], altitude: 15 },
  { id: 1080700, name: "Lagos", district: "Faro", region: "algarve", lat: 37.102, lng: -8.675, normRainfall: 460, normTemp: 18.0, typicalSoils: ["calcario", "argiloso"], altitude: 25 },
  { id: 1080800, name: "Loulé", district: "Faro", region: "algarve", lat: 37.144, lng: -8.024, normRainfall: 500, normTemp: 17.5, typicalSoils: ["argiloso", "xistoso", "calcario"], altitude: 160 },
  { id: 1081400, name: "Tavira", district: "Faro", region: "algarve", lat: 37.127, lng: -7.650, normRainfall: 530, normTemp: 18.0, typicalSoils: ["argiloso", "calcario"], altitude: 25 },
  { id: 1080100, name: "Albufeira", district: "Faro", region: "algarve", lat: 37.090, lng: -8.250, normRainfall: 440, normTemp: 18.2, typicalSoils: ["calcario", "argiloso"], altitude: 80 },
  { id: 1081300, name: "Silves", district: "Faro", region: "algarve", lat: 37.189, lng: -8.439, normRainfall: 550, normTemp: 18.0, typicalSoils: ["calcario", "xistoso", "argiloso"], altitude: 35 },

  // DISTRICT 09 - GUARDA
  { id: 1090300, name: "Guarda", district: "Guarda", region: "beira_interior", lat: 40.537, lng: -7.269, normRainfall: 887, normTemp: 9.7, typicalSoils: ["granitico", "xistoso"], altitude: 1000 },
  { id: 1090200, name: "Celorico da Beira", district: "Guarda", region: "beira_interior", lat: 40.636, lng: -7.389, normRainfall: 800, normTemp: 11.0, typicalSoils: ["xistoso", "granitico"], altitude: 660 },
  { id: 1090600, name: "Sabugal", district: "Guarda", region: "beira_interior", lat: 40.347, lng: -7.091, normRainfall: 750, normTemp: 11.5, typicalSoils: ["granitico", "xistoso"], altitude: 820 },
  { id: 1090700, name: "Seia", district: "Guarda", region: "beira_interior", lat: 40.419, lng: -7.703, normRainfall: 1300, normTemp: 10.0, typicalSoils: ["granitico", "xistoso"], altitude: 540 },
  { id: 1090100, name: "Almeida", district: "Guarda", region: "beira_interior", lat: 40.727, lng: -6.908, normRainfall: 700, normTemp: 11.0, typicalSoils: ["granitico", "franco"], altitude: 760 },

  // DISTRICT 10 - LEIRIA
  { id: 1100700, name: "Leiria", district: "Leiria", region: "centro", lat: 39.741, lng: -8.807, normRainfall: 768, normTemp: 15.6, typicalSoils: ["calcario", "argiloso", "franco"], altitude: 50 },
  { id: 1100600, name: "Figueiró dos Vinhos", district: "Leiria", region: "centro", lat: 39.906, lng: -8.280, normRainfall: 1200, normTemp: 14.0, typicalSoils: ["xistoso", "franco_argiloso"], altitude: 390 },
  { id: 1100400, name: "Caldas da Rainha", district: "Leiria", region: "centro", lat: 39.401, lng: -9.134, normRainfall: 700, normTemp: 16.0, typicalSoils: ["calcario", "argiloso"], altitude: 50 },
  { id: 1101000, name: "Peniche", district: "Leiria", region: "centro", lat: 39.356, lng: -9.381, normRainfall: 650, normTemp: 16.5, typicalSoils: ["calcario", "franco"], altitude: 20 },
  { id: 1101200, name: "Torres Novas", district: "Leiria", region: "ribatejo", lat: 39.479, lng: -8.537, normRainfall: 720, normTemp: 15.5, typicalSoils: ["argiloso", "calcario"], altitude: 50 },

  // DISTRICT 11 - LISBOA
  { id: 1110600, name: "Lisboa", district: "Lisboa", region: "ribatejo", lat: 38.717, lng: -9.139, normRainfall: 725, normTemp: 17.5, typicalSoils: ["argiloso", "calcario"], altitude: 80 },
  { id: 1110500, name: "Cascais", district: "Lisboa", region: "ribatejo", lat: 38.697, lng: -9.421, normRainfall: 720, normTemp: 17.2, typicalSoils: ["calcario", "argiloso"], altitude: 30 },
  { id: 1110800, name: "Loures", district: "Lisboa", region: "ribatejo", lat: 38.831, lng: -9.168, normRainfall: 750, normTemp: 16.5, typicalSoils: ["argiloso", "franco_argiloso"], altitude: 70 },
  { id: 1111100, name: "Sintra", district: "Lisboa", region: "centro", lat: 38.800, lng: -9.388, normRainfall: 900, normTemp: 15.5, typicalSoils: ["calcario", "franco"], altitude: 200 },
  { id: 1110100, name: "Alenquer", district: "Lisboa", region: "ribatejo", lat: 39.059, lng: -9.014, normRainfall: 700, normTemp: 16.5, typicalSoils: ["argiloso", "calcario", "franco_argiloso"], altitude: 90 },
  { id: 1110300, name: "Azambuja", district: "Lisboa", region: "ribatejo", lat: 39.070, lng: -8.869, normRainfall: 640, normTemp: 16.8, typicalSoils: ["franco_argiloso", "argiloso"], altitude: 20 },

  // DISTRICT 12 - PORTALEGRE
  { id: 1120600, name: "Portalegre", district: "Portalegre", region: "alentejo", lat: 39.297, lng: -7.428, normRainfall: 736, normTemp: 16.2, typicalSoils: ["xistoso", "granitico", "argiloso"], altitude: 600 },
  { id: 1121000, name: "Marvão", district: "Portalegre", region: "alentejo", lat: 39.391, lng: -7.363, normRainfall: 800, normTemp: 14.5, typicalSoils: ["xistoso", "granitico"], altitude: 862 },
  { id: 1120200, name: "Castelo de Vide", district: "Portalegre", region: "alentejo", lat: 39.420, lng: -7.460, normRainfall: 810, normTemp: 14.0, typicalSoils: ["xistoso", "calcario"], altitude: 700 },
  { id: 1120400, name: "Elvas", district: "Portalegre", region: "alentejo", lat: 38.880, lng: -7.164, normRainfall: 550, normTemp: 16.5, typicalSoils: ["argiloso", "calcario"], altitude: 300 },
  { id: 1120500, name: "Fronteira", district: "Portalegre", region: "alentejo", lat: 39.054, lng: -7.644, normRainfall: 580, normTemp: 17.0, typicalSoils: ["argiloso", "calcario"], altitude: 380 },

  // DISTRICT 13 - PORTO
  { id: 1131200, name: "Porto", district: "Porto", region: "norte", lat: 41.149, lng: -8.611, normRainfall: 1182, normTemp: 14.5, typicalSoils: ["franco", "granitico"], altitude: 95 },
  { id: 1130400, name: "Gondomar", district: "Porto", region: "norte", lat: 41.161, lng: -8.535, normRainfall: 1150, normTemp: 14.8, typicalSoils: ["granitico", "franco"], altitude: 80 },
  { id: 1130600, name: "Maia", district: "Porto", region: "norte", lat: 41.234, lng: -8.622, normRainfall: 1200, normTemp: 14.5, typicalSoils: ["franco", "granitico"], altitude: 90 },
  { id: 1130800, name: "Matosinhos", district: "Porto", region: "norte", lat: 41.183, lng: -8.697, normRainfall: 1100, normTemp: 14.8, typicalSoils: ["franco_arenoso", "arenoso"], altitude: 20 },
  { id: 1131000, name: "Paredes", district: "Porto", region: "norte", lat: 41.206, lng: -8.330, normRainfall: 1250, normTemp: 13.5, typicalSoils: ["granitico", "franco"], altitude: 170 },

  // DISTRICT 14 - SANTARÉM
  { id: 1141200, name: "Santarém", district: "Santarém", region: "ribatejo", lat: 39.237, lng: -8.685, normRainfall: 583, normTemp: 16.5, typicalSoils: ["argiloso", "franco_argiloso", "calcario"], altitude: 103 },
  { id: 1141300, name: "Tomar", district: "Santarém", region: "ribatejo", lat: 39.603, lng: -8.414, normRainfall: 720, normTemp: 15.5, typicalSoils: ["calcario", "argiloso"], altitude: 75 },
  { id: 1140600, name: "Entroncamento", district: "Santarém", region: "ribatejo", lat: 39.461, lng: -8.467, normRainfall: 650, normTemp: 15.8, typicalSoils: ["franco_argiloso", "argiloso"], altitude: 55 },
  { id: 1140700, name: "Ferreira do Zêzere", district: "Santarém", region: "ribatejo", lat: 39.703, lng: -8.291, normRainfall: 900, normTemp: 14.5, typicalSoils: ["xistoso", "calcario"], altitude: 230 },
  { id: 1141400, name: "Torres Vedras", district: "Santarém", region: "centro", lat: 39.093, lng: -9.258, normRainfall: 714, normTemp: 16.0, typicalSoils: ["calcario", "argiloso", "franco_argiloso"], altitude: 70 },
  { id: 1141500, name: "Vila Nova da Barquinha", district: "Santarém", region: "ribatejo", lat: 39.452, lng: -8.429, normRainfall: 640, normTemp: 15.8, typicalSoils: ["franco", "argiloso"], altitude: 30 },

  // DISTRICT 15 - SETÚBAL
  { id: 1150900, name: "Setúbal", district: "Setúbal", region: "ribatejo", lat: 38.524, lng: -8.892, normRainfall: 530, normTemp: 17.6, typicalSoils: ["calcario", "argiloso", "arenoso"], altitude: 30 },
  { id: 1150700, name: "Palmela", district: "Setúbal", region: "ribatejo", lat: 38.570, lng: -8.904, normRainfall: 570, normTemp: 17.0, typicalSoils: ["arenoso", "franco_arenoso", "argiloso"], altitude: 230 },
  { id: 1150400, name: "Grândola", district: "Setúbal", region: "alentejo", lat: 38.175, lng: -8.568, normRainfall: 560, normTemp: 17.5, typicalSoils: ["xistoso", "arenoso", "franco_arenoso"], altitude: 100 },
  { id: 1150600, name: "Montijo", district: "Setúbal", region: "ribatejo", lat: 38.706, lng: -8.972, normRainfall: 580, normTemp: 17.0, typicalSoils: ["franco", "argiloso"], altitude: 10 },
  { id: 1151000, name: "Sines", district: "Setúbal", region: "alentejo", lat: 37.956, lng: -8.866, normRainfall: 500, normTemp: 17.5, typicalSoils: ["arenoso", "xistoso"], altitude: 50 },
  { id: 1150500, name: "Santiago do Cacém", district: "Setúbal", region: "alentejo", lat: 38.020, lng: -8.695, normRainfall: 579, normTemp: 17.0, typicalSoils: ["xistoso", "franco_argiloso"], altitude: 220 },

  // DISTRICT 16 - VIANA DO CASTELO
  { id: 1161300, name: "Viana do Castelo", district: "Viana do Castelo", region: "norte", lat: 41.694, lng: -8.833, normRainfall: 1437, normTemp: 14.8, typicalSoils: ["franco", "granitico", "franco_argiloso"], altitude: 15 },
  { id: 1160700, name: "Monção", district: "Viana do Castelo", region: "norte", lat: 42.079, lng: -8.482, normRainfall: 1500, normTemp: 13.5, typicalSoils: ["franco", "granitico"], altitude: 30 },
  { id: 1160500, name: "Caminha", district: "Viana do Castelo", region: "norte", lat: 41.873, lng: -8.839, normRainfall: 1700, normTemp: 14.5, typicalSoils: ["franco_argiloso", "franco"], altitude: 10 },
  { id: 1161100, name: "Paredes de Coura", district: "Viana do Castelo", region: "norte", lat: 41.908, lng: -8.565, normRainfall: 1700, normTemp: 13.0, typicalSoils: ["granitico", "franco"], altitude: 120 },

  // DISTRICT 17 - VILA REAL
  { id: 1171300, name: "Vila Real", district: "Vila Real", region: "tras_os_montes", lat: 41.302, lng: -7.747, normRainfall: 890, normTemp: 13.3, typicalSoils: ["granitico", "xistoso"], altitude: 475 },
  { id: 1170300, name: "Chaves", district: "Vila Real", region: "tras_os_montes", lat: 41.742, lng: -7.470, normRainfall: 913, normTemp: 12.9, typicalSoils: ["granitico", "argiloso"], altitude: 350 },
  { id: 1170600, name: "Lamego", district: "Vila Real", region: "tras_os_montes", lat: 41.101, lng: -7.808, normRainfall: 800, normTemp: 14.0, typicalSoils: ["xistoso", "granitico"], altitude: 500 },
  { id: 1170700, name: "Mesão Frio", district: "Vila Real", region: "tras_os_montes", lat: 41.155, lng: -7.992, normRainfall: 750, normTemp: 14.5, typicalSoils: ["xistoso", "granitico"], altitude: 330 },
  { id: 1171400, name: "Peso da Régua", district: "Vila Real", region: "tras_os_montes", lat: 41.161, lng: -7.788, normRainfall: 715, normTemp: 14.5, typicalSoils: ["xistoso", "granitico"], altitude: 210 },

  // DISTRICT 18 - VISEU
  { id: 1181400, name: "Viseu", district: "Viseu", region: "centro", lat: 40.656, lng: -7.914, normRainfall: 938, normTemp: 12.6, typicalSoils: ["granitico", "franco", "xistoso"], altitude: 480 },
  { id: 1180500, name: "Castro Daire", district: "Viseu", region: "centro", lat: 40.900, lng: -7.940, normRainfall: 1100, normTemp: 12.0, typicalSoils: ["granitico", "xistoso"], altitude: 560 },
  { id: 1180900, name: "Lamego", district: "Viseu", region: "centro", lat: 41.099, lng: -7.811, normRainfall: 870, normTemp: 13.5, typicalSoils: ["xistoso", "calcario"], altitude: 460 },
  { id: 1181100, name: "Moimenta da Beira", district: "Viseu", region: "centro", lat: 41.040, lng: -7.622, normRainfall: 820, normTemp: 12.0, typicalSoils: ["granitico", "xistoso"], altitude: 680 },
  { id: 1181300, name: "Tondela", district: "Viseu", region: "centro", lat: 40.519, lng: -8.084, normRainfall: 1050, normTemp: 13.0, typicalSoils: ["granitico", "franco"], altitude: 360 },
  { id: 1181600, name: "Vila Nova de Paiva", district: "Viseu", region: "centro", lat: 40.856, lng: -7.738, normRainfall: 900, normTemp: 12.0, typicalSoils: ["granitico", "xistoso"], altitude: 750 },
];

// Deduplicate by id (in case of any duplicates)
const seen = new Set<number>();
export const MUNICIPALITIES_LIST = MUNICIPALITIES.filter((m) => {
  if (seen.has(m.id)) return false;
  seen.add(m.id);
  return true;
});

export function getMunicipalityById(id: number): Municipality | undefined {
  return MUNICIPALITIES_LIST.find((m) => m.id === id);
}

// Haversine distance in km
function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function getNearestMunicipality(lat: number, lng: number): Municipality {
  let nearest = MUNICIPALITIES_LIST[0]!;
  let minDist = Infinity;
  for (const m of MUNICIPALITIES_LIST) {
    const d = haversine(lat, lng, m.lat, m.lng);
    if (d < minDist) { minDist = d; nearest = m; }
  }
  return nearest;
}

// Map DGT COS2018 land use class to soil type suggestion
export function cosClassToSoilSuggestion(cosLabel: string): string | null {
  const lc = cosLabel.toLowerCase();
  if (lc.includes("sobreiro") || lc.includes("azinheiro")) return "argiloso";
  if (lc.includes("eucalipto")) return "franco_arenoso";
  if (lc.includes("pinheiro")) return "arenoso";
  if (lc.includes("carvalho") || lc.includes("castanheiro")) return "humifero";
  if (lc.includes("olival") || lc.includes("culturas permanentes")) return "argiloso";
  if (lc.includes("vinha")) return "xistoso";
  if (lc.includes("regadio") || lc.includes("irrigad")) return "franco_argiloso";
  if (lc.includes("sequeiro") || lc.includes("cultura")) return "franco_argiloso";
  if (lc.includes("pastagem") || lc.includes("prado")) return "franco";
  if (lc.includes("mato") || lc.includes("rocha") || lc.includes("afloramento")) return "xistoso";
  if (lc.includes("floresta")) return "franco_argiloso";
  return null;
}
