/**
 * ============================================================
 *  SIMULASI TATA SURYA - Mesin Fisika (JavaScript Port)
 * ============================================================
 * 
 *  Port dari solar_system_physics.cpp ke JavaScript
 *  Mengimplementasikan mekanika orbit Kepler yang sama
 *  untuk menjalankan simulasi di browser.
 * ============================================================
 */

// ==================== KONSTANTA FISIKA ====================
export const Constants = {
  G: 6.67430e-11,
  AU: 1.496e+11,
  SOLAR_MASS: 1.989e+30,
  DAY_SECONDS: 86400.0,
  YEAR_SECONDS: 365.25 * 86400.0,
  PI: Math.PI,
  TWO_PI: 2.0 * Math.PI,
  DEG_TO_RAD: Math.PI / 180.0,
};

// ==================== DATA PLANET ====================
export const PLANET_DATA = {
  sun: {
    name: 'Matahari',
    nameEN: 'Sun',
    type: 'Bintang (G2V)',
    mass: 1.989e+30,
    radius: 696340,
    radiusDisplay: 3.5,
    rotationPeriod: 609.12,
    color: 0xffd700,
    emissive: 0xff8c00,
    description: 'Matahari adalah bintang di pusat tata surya kita. Matahari merupakan bola gas panas raksasa yang terdiri terutama dari hidrogen dan helium. Suhu permukaannya mencapai sekitar 5.500°C, sementara suhu intinya bisa mencapai 15 juta°C. Matahari menghasilkan energi melalui fusi nuklir, mengubah hidrogen menjadi helium.',
    stats: {
      'Massa': '1.989 × 10³⁰ kg',
      'Radius': '696.340 km',
      'Suhu Permukaan': '5.778 K',
      'Suhu Inti': '~15 juta K',
      'Luminositas': '3.828 × 10²⁶ W',
      'Umur': '~4.6 miliar tahun',
    },
    orbit: null,
    atmosphere: null,
    rings: null,
  },
  
  mercury: {
    name: 'Merkurius',
    nameEN: 'Mercury',
    type: 'Planet Terestrial',
    mass: 3.301e+23,
    radius: 2439.7,
    radiusDisplay: 0.5,
    rotationPeriod: 1407.6,
    color: 0xa5a5a5,
    emissive: 0x222222,
    description: 'Merkurius adalah planet terkecil dan terdekat dari Matahari di tata surya. Planet ini tidak memiliki atmosfer yang signifikan, sehingga permukaannya dipenuhi kawah-kawah mirip Bulan. Perbedaan suhu siang dan malamnya sangat ekstrem, dari -180°C hingga 430°C.',
    stats: {
      'Massa': '3.301 × 10²³ kg',
      'Radius': '2.439,7 km',
      'Jarak dari Matahari': '0.387 AU',
      'Periode Orbit': '87.97 hari',
      'Suhu Permukaan': '-180 s/d 430°C',
      'Satelit': '0',
    },
    orbit: {
      semiMajorAxis: 0.38709927,
      eccentricity: 0.20563593,
      inclination: 7.00497902,
      longitudeAscNode: 48.33076593,
      argPerihelion: 77.45779628,
      meanAnomaly0: 174.796,
      orbitalPeriod: 0.2408467,
    },
    atmosphere: null,
    rings: null,
  },
  
  venus: {
    name: 'Venus',
    nameEN: 'Venus',
    type: 'Planet Terestrial',
    mass: 4.867e+24,
    radius: 6051.8,
    radiusDisplay: 0.9,
    rotationPeriod: -5832.5,
    color: 0xfdf6d8,
    emissive: 0x2d2919,
    description: 'Venus sering disebut "kembaran Bumi" karena ukurannya yang mirip, namun kondisinya sangat berbeda. Atmosfer tebalnya yang terdiri dari CO₂ menciptakan efek rumah kaca ekstrem, menjadikannya planet terpanas di tata surya dengan suhu permukaan sekitar 462°C.',
    stats: {
      'Massa': '4.867 × 10²⁴ kg',
      'Radius': '6.051,8 km',
      'Jarak dari Matahari': '0.723 AU',
      'Periode Orbit': '224.7 hari',
      'Suhu Permukaan': '~462°C',
      'Satelit': '0',
    },
    orbit: {
      semiMajorAxis: 0.72333566,
      eccentricity: 0.00677672,
      inclination: 3.39467605,
      longitudeAscNode: 76.67984255,
      argPerihelion: 131.60246718,
      meanAnomaly0: 50.115,
      orbitalPeriod: 0.61519726,
    },
    atmosphere: { color: 0xffe6a3, opacity: 0.22, scale: 1.08 },
    rings: null,
  },
  
  earth: {
    name: 'Bumi',
    nameEN: 'Earth',
    type: 'Planet Terestrial',
    mass: 5.972e+24,
    radius: 6371.0,
    radiusDisplay: 1.0,
    rotationPeriod: 23.9345,
    color: 0x1f78d1,
    emissive: 0x051a3a,
    description: 'Bumi adalah satu-satunya planet yang diketahui mendukung kehidupan. Dengan atmosfer yang kaya oksigen, air cair di permukaannya, dan medan magnet pelindung, Bumi menyediakan lingkungan yang unik. Bumi memiliki satu satelit alami yaitu Bulan.',
    stats: {
      'Massa': '5.972 × 10²⁴ kg',
      'Radius': '6.371 km',
      'Jarak dari Matahari': '1.000 AU',
      'Periode Orbit': '365.25 hari',
      'Suhu Rata-rata': '15°C',
      'Satelit': '1 (Bulan)',
    },
    orbit: {
      semiMajorAxis: 1.00000261,
      eccentricity: 0.01671123,
      inclination: 0.00001531,
      longitudeAscNode: -11.26064,
      argPerihelion: 102.93768193,
      meanAnomaly0: 357.51716,
      orbitalPeriod: 1.0000174,
    },
    atmosphere: { color: 0x7ec0ff, opacity: 0.25, scale: 1.06 },
    rings: null,
  },
  
  mars: {
    name: 'Mars',
    nameEN: 'Mars',
    type: 'Planet Terestrial',
    mass: 6.417e+23,
    radius: 3389.5,
    radiusDisplay: 0.7,
    rotationPeriod: 24.6229,
    color: 0xe05a47,
    emissive: 0x3d100b,
    description: 'Mars dikenal sebagai "Planet Merah" karena oksida besi (karat) di permukaannya. Planet ini memiliki gunung tertinggi di tata surya, Olympus Mons (21.9 km), dan lembah terbesar, Valles Marineris. Mars memiliki dua satelit kecil: Phobos dan Deimos.',
    stats: {
      'Massa': '6.417 × 10²³ kg',
      'Radius': '3.389,5 km',
      'Jarak dari Matahari': '1.524 AU',
      'Periode Orbit': '687 hari',
      'Suhu Rata-rata': '-63°C',
      'Satelit': '2 (Phobos, Deimos)',
    },
    orbit: {
      semiMajorAxis: 1.52371034,
      eccentricity: 0.09339410,
      inclination: 1.84969142,
      longitudeAscNode: 49.55953891,
      argPerihelion: -23.94362959,
      meanAnomaly0: 19.373,
      orbitalPeriod: 1.8808476,
    },
    atmosphere: { color: 0xff9977, opacity: 0.12, scale: 1.05 },
    rings: null,
  },
  
  jupiter: {
    name: 'Jupiter',
    nameEN: 'Jupiter',
    type: 'Planet Gas Raksasa',
    mass: 1.898e+27,
    radius: 69911.0,
    radiusDisplay: 2.5,
    rotationPeriod: 9.925,
    color: 0xd89f68,
    emissive: 0x241407,
    description: 'Jupiter adalah planet terbesar di tata surya, massanya 2.5 kali gabungan semua planet lain. Jupiter terkenal dengan Bintik Merah Besarnya - badai antisiklon raksasa yang telah berlangsung selama ratusan tahun. Planet ini memiliki 95 satelit yang diketahui, termasuk empat bulan Galileo.',
    stats: {
      'Massa': '1.898 × 10²⁷ kg',
      'Radius': '69.911 km',
      'Jarak dari Matahari': '5.203 AU',
      'Periode Orbit': '11.86 tahun',
      'Suhu Awan': '-145°C',
      'Satelit': '95 diketahui',
    },
    orbit: {
      semiMajorAxis: 5.20288700,
      eccentricity: 0.04838624,
      inclination: 1.30439695,
      longitudeAscNode: 100.47390909,
      argPerihelion: 14.72847983,
      meanAnomaly0: 20.020,
      orbitalPeriod: 11.862615,
    },
    atmosphere: null,
    rings: null,
  },
  
  saturn: {
    name: 'Saturnus',
    nameEN: 'Saturn',
    type: 'Planet Gas Raksasa',
    mass: 5.683e+26,
    radius: 58232.0,
    radiusDisplay: 2.2,
    rotationPeriod: 10.656,
    color: 0xf4d0a4,
    emissive: 0x2d2212,
    description: 'Saturnus terkenal dengan sistem cincinnya yang spektakuler, terdiri dari partikel es dan batuan. Meskipun bukan satu-satunya planet bercincin, cincin Saturnus adalah yang paling megah dan dapat dilihat dari Bumi. Densitasnya lebih rendah dari air, sehingga secara teoritis bisa mengapung.',
    stats: {
      'Massa': '5.683 × 10²⁶ kg',
      'Radius': '58.232 km',
      'Jarak dari Matahari': '9.537 AU',
      'Periode Orbit': '29.45 tahun',
      'Suhu Awan': '-178°C',
      'Satelit': '146 diketahui',
    },
    orbit: {
      semiMajorAxis: 9.53667594,
      eccentricity: 0.05386179,
      inclination: 2.48599187,
      longitudeAscNode: 113.66242448,
      argPerihelion: 92.59887831,
      meanAnomaly0: 317.020,
      orbitalPeriod: 29.447498,
    },
    atmosphere: null,
    rings: {
      innerRadius: 1.5,
      outerRadius: 2.8,
      color: 0xe8cfb0,
      opacity: 0.8,
    },
  },
  
  uranus: {
    name: 'Uranus',
    nameEN: 'Uranus',
    type: 'Planet Es Raksasa',
    mass: 8.681e+25,
    radius: 25362.0,
    radiusDisplay: 1.6,
    rotationPeriod: -17.24,
    color: 0xb0e8e4,
    emissive: 0x143532,
    description: 'Uranus unik karena sumbunya yang sangat miring (~98°), sehingga terlihat "berguling" dalam orbitnya. Warna biru-hijau cerahnya berasal dari metana di atmosfernya. Uranus memiliki sistem cincin tipis dan 28 satelit yang diketahui.',
    stats: {
      'Massa': '8.681 × 10²⁵ kg',
      'Radius': '25.362 km',
      'Jarak dari Matahari': '19.19 AU',
      'Periode Orbit': '84.01 tahun',
      'Suhu Awan': '-224°C',
      'Satelit': '28 diketahui',
    },
    orbit: {
      semiMajorAxis: 19.18916464,
      eccentricity: 0.04725744,
      inclination: 0.77263783,
      longitudeAscNode: 74.01692503,
      argPerihelion: 170.95427630,
      meanAnomaly0: 142.238600,
      orbitalPeriod: 84.016846,
    },
    atmosphere: { color: 0xd1f2f0, opacity: 0.12, scale: 1.06 },
    rings: {
      innerRadius: 1.3,
      outerRadius: 1.8,
      color: 0xd1f2f0,
      opacity: 0.45,
    },
  },
  
  neptune: {
    name: 'Neptunus',
    nameEN: 'Neptune',
    type: 'Planet Es Raksasa',
    mass: 1.024e+26,
    radius: 24622.0,
    radiusDisplay: 1.5,
    rotationPeriod: 16.11,
    color: 0x274687,
    emissive: 0x0c1e4a,
    description: 'Neptunus adalah planet terjauh dari Matahari. Angin di Neptunus adalah yang tercepat di tata surya, mencapai 2.100 km/jam. Planet ini memiliki Bintik Gelap Besar yang mirip dengan badai Jupiter. Neptunus memiliki 16 satelit yang diketahui, termasuk Triton yang besar.',
    stats: {
      'Massa': '1.024 × 10²⁶ kg',
      'Radius': '24.622 km',
      'Jarak dari Matahari': '30.07 AU',
      'Periode Orbit': '164.8 tahun',
      'Suhu Awan': '-214°C',
      'Satelit': '16 diketahui',
    },
    orbit: {
      semiMajorAxis: 30.06992276,
      eccentricity: 0.00859048,
      inclination: 1.77004347,
      longitudeAscNode: 131.78422574,
      argPerihelion: 44.96476227,
      meanAnomaly0: 256.228,
      orbitalPeriod: 164.8,
    },
    atmosphere: { color: 0x4d7fff, opacity: 0.15, scale: 1.06 },
    rings: null,
  },
  
  pluto: {
    name: 'Pluto',
    nameEN: 'Pluto',
    type: 'Planet Katai',
    mass: 1.303e+22,
    radius: 1188.3,
    radiusDisplay: 0.35,
    rotationPeriod: -153.28,
    color: 0xc5b4a2,
    emissive: 0x251c15,
    description: 'Pluto adalah planet katai terbesar di Sabuk Kuiper. Ditemukan pada tahun 1930, Pluto dianggap sebagai planet kesembilan selama 76 tahun sebelum diklasifikasikan kembali pada tahun 2006. Permukaannya dilapisi es nitrogen dan metana, dan memiliki wilayah terang berbentuk hati raksasa bernama Tombaugh Regio. Pluto memiliki orbit yang sangat lonjong (eksentris) dan miring.',
    stats: {
      'Massa': '1.303 × 10²² kg',
      'Radius': '1.188,3 km',
      'Jarak dari Matahari': '39.48 AU',
      'Periode Orbit': '247.9 tahun',
      'Suhu Permukaan': '-225°C',
      'Satelit': '5 (Charon, Nix, Hydra, dll)',
    },
    orbit: {
      semiMajorAxis: 39.482,
      eccentricity: 0.2488,
      inclination: 17.16,
      longitudeAscNode: 110.3,
      argPerihelion: 113.8,
      meanAnomaly0: 14.5,
      orbitalPeriod: 247.94,
    },
    atmosphere: { color: 0xccddee, opacity: 0.08, scale: 1.05 },
    rings: null,
  },
};

// ==================== MESIN FISIKA ====================

export class SolarSystemPhysics {
  constructor() {
    this.simulationTime = 0; // days
    this.timeStep = 1.0;     // days per step
    this.positions = {};     // { planetKey: { x, y, z } }
    
    // Initialize positions
    for (const [key, data] of Object.entries(PLANET_DATA)) {
      if (data.orbit) {
        this.positions[key] = this.calculateKeplerianPosition(data.orbit, 0);
      } else {
        this.positions[key] = { x: 0, y: 0, z: 0 };
      }
    }
  }
  
  /**
   * Solve Kepler's equation: M = E - e*sin(E)
   * Using Newton-Raphson method (same as C++ implementation)
   */
  solveKepler(M, e, maxIterations = 100, tolerance = 1e-12) {
    M = M % Constants.TWO_PI;
    if (M < 0) M += Constants.TWO_PI;
    
    let E = M;
    if (e > 0.8) E = Constants.PI;
    
    for (let i = 0; i < maxIterations; i++) {
      const dE = (E - e * Math.sin(E) - M) / (1.0 - e * Math.cos(E));
      E -= dE;
      if (Math.abs(dE) < tolerance) break;
    }
    
    return E;
  }
  
  /**
   * Calculate position from Keplerian orbital elements
   */
  calculateKeplerianPosition(orbit, daysSinceEpoch) {
    if (!orbit || orbit.orbitalPeriod <= 0) return { x: 0, y: 0, z: 0 };
    
    const n = Constants.TWO_PI / (orbit.orbitalPeriod * 365.25);
    const M = (orbit.meanAnomaly0 * Constants.DEG_TO_RAD) + n * daysSinceEpoch;
    
    const E = this.solveKepler(M, orbit.eccentricity);
    
    const cosE = Math.cos(E);
    const sinE = Math.sin(E);
    const e = orbit.eccentricity;
    
    const trueAnomaly = Math.atan2(
      Math.sqrt(1.0 - e * e) * sinE,
      cosE - e
    );
    
    const r = orbit.semiMajorAxis * (1.0 - e * cosE);
    
    const xOrbit = r * Math.cos(trueAnomaly);
    const yOrbit = r * Math.sin(trueAnomaly);
    
    const omega = orbit.argPerihelion * Constants.DEG_TO_RAD;
    const Omega = orbit.longitudeAscNode * Constants.DEG_TO_RAD;
    const incl = orbit.inclination * Constants.DEG_TO_RAD;
    
    const cosOmega = Math.cos(Omega);
    const sinOmega = Math.sin(Omega);
    const cosomega = Math.cos(omega);
    const sinomega = Math.sin(omega);
    const cosIncl = Math.cos(incl);
    const sinIncl = Math.sin(incl);
    
    const x = (cosOmega * cosomega - sinOmega * sinomega * cosIncl) * xOrbit +
              (-cosOmega * sinomega - sinOmega * cosomega * cosIncl) * yOrbit;
    
    const y = (sinOmega * cosomega + cosOmega * sinomega * cosIncl) * xOrbit +
              (-sinOmega * sinomega + cosOmega * cosomega * cosIncl) * yOrbit;
    
    const z = (sinomega * sinIncl) * xOrbit +
              (cosomega * sinIncl) * yOrbit;
    
    return { x, y, z };
  }
  
  /**
   * Step the simulation forward by dt days
   */
  step(dt) {
    this.simulationTime += dt;
    
    for (const [key, data] of Object.entries(PLANET_DATA)) {
      if (data.orbit) {
        this.positions[key] = this.calculateKeplerianPosition(data.orbit, this.simulationTime);
      }
    }
  }
  
  /**
   * Get position of a planet
   */
  getPosition(planetKey) {
    return this.positions[planetKey] || { x: 0, y: 0, z: 0 };
  }
  
  /**
   * Get simulation time in days
   */
  getTime() {
    return this.simulationTime;
  }
  
  /**
   * Reset simulation
   */
  reset() {
    this.simulationTime = 0;
    for (const [key, data] of Object.entries(PLANET_DATA)) {
      if (data.orbit) {
        this.positions[key] = this.calculateKeplerianPosition(data.orbit, 0);
      }
    }
  }
}
