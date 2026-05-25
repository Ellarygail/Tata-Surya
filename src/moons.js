/**
 * ============================================================
 *  DATA BULAN / SATELIT ALAMI SETIAP PLANET
 * ============================================================
 *
 *  Bulan-bulan utama ditampilkan sebagai objek individu.
 *  Bulan-bulan kecil ditampilkan sebagai partikel.
 *
 *  Data orbital: jarak (planet radii), periode (hari), radius (km)
 * ============================================================
 */

export const MOON_DATA = {
  // ======= MERKURIUS: 0 bulan =======
  mercury: { totalCount: 0, majorMoons: [], minorCount: 0 },

  // ======= VENUS: 0 bulan =======
  venus: { totalCount: 0, majorMoons: [], minorCount: 0 },

  // ======= BUMI: 1 bulan =======
  earth: {
    totalCount: 1,
    minorCount: 0,
    majorMoons: [
      {
        name: 'Bulan', nameEN: 'Moon',
        radius: 1737.4, displayRadius: 0.3,
        orbitRadius: 2.8, // scene units from planet center
        period: 27.322, // days
        inclination: 5.145, // degrees
        color: 0xaaaaaa, emissive: 0x222222,
        description: 'Satelit alami Bumi, objek terterang kedua di langit setelah Matahari.',
      },
    ],
  },

  // ======= MARS: 2 bulan =======
  mars: {
    totalCount: 2,
    minorCount: 0,
    majorMoons: [
      {
        name: 'Phobos', nameEN: 'Phobos',
        radius: 11.267, displayRadius: 0.12,
        orbitRadius: 1.8, period: 0.3189, inclination: 1.08,
        color: 0x8b7d6b, emissive: 0x1a1a15,
        description: 'Bulan terbesar Mars, mengorbit sangat dekat dan akan hancur dalam ~50 juta tahun.',
      },
      {
        name: 'Deimos', nameEN: 'Deimos',
        radius: 6.2, displayRadius: 0.08,
        orbitRadius: 2.6, period: 1.2624, inclination: 1.79,
        color: 0x9b8b7b, emissive: 0x1a1815,
        description: 'Bulan terkecil Mars, berbentuk tidak beraturan mirip kentang.',
      },
    ],
  },

  // ======= JUPITER: 95 bulan =======
  jupiter: {
    totalCount: 95,
    minorCount: 87, // 95 - 8 major
    minorCloudRadius: { inner: 5.5, outer: 12 },
    majorMoons: [
      // === 4 Bulan Galileo ===
      {
        name: 'Io', nameEN: 'Io',
        radius: 1821.6, displayRadius: 0.25,
        orbitRadius: 4.2, period: 1.769, inclination: 0.04,
        color: 0xffdd44, emissive: 0x332a08,
        description: 'Objek paling aktif vulkanis di tata surya dengan ratusan gunung berapi.',
      },
      {
        name: 'Europa', nameEN: 'Europa',
        radius: 1560.8, displayRadius: 0.22,
        orbitRadius: 5.2, period: 3.551, inclination: 0.47,
        color: 0xc8c0b0, emissive: 0x222018,
        description: 'Memiliki lautan air asin di bawah kerak es, kandidat utama kehidupan ekstraterestrial.',
      },
      {
        name: 'Ganymede', nameEN: 'Ganymede',
        radius: 2634.1, displayRadius: 0.3,
        orbitRadius: 6.5, period: 7.155, inclination: 0.18,
        color: 0x998877, emissive: 0x1a1815,
        description: 'Satelit terbesar di tata surya, lebih besar dari Merkurius. Memiliki medan magnet sendiri.',
      },
      {
        name: 'Callisto', nameEN: 'Callisto',
        radius: 2410.3, displayRadius: 0.28,
        orbitRadius: 8.0, period: 16.689, inclination: 0.19,
        color: 0x665544, emissive: 0x151210,
        description: 'Permukaan paling banyak kawah di tata surya. Mungkin memiliki lautan bawah permukaan.',
      },
      // === Bulan Besar Lainnya ===
      {
        name: 'Amalthea', nameEN: 'Amalthea',
        radius: 83.5, displayRadius: 0.1,
        orbitRadius: 3.6, period: 0.498, inclination: 0.38,
        color: 0xcc4444, emissive: 0x220808,
        description: 'Bulan dalam Jupiter berwarna kemerahan, mungkin karena sulfur dari Io.',
      },
      {
        name: 'Himalia', nameEN: 'Himalia',
        radius: 85, displayRadius: 0.1,
        orbitRadius: 9.5, period: 250.56, inclination: 27.5,
        color: 0x777766, emissive: 0x151510,
        description: 'Bulan iregular terbesar Jupiter.',
      },
      {
        name: 'Thebe', nameEN: 'Thebe',
        radius: 49.3, displayRadius: 0.07,
        orbitRadius: 3.3, period: 0.675, inclination: 1.08,
        color: 0x887766, emissive: 0x151210,
        description: 'Bulan kecil dalam yang mengorbit di dekat cincin Jupiter.',
      },
      {
        name: 'Metis', nameEN: 'Metis',
        radius: 21.5, displayRadius: 0.06,
        orbitRadius: 3.1, period: 0.295, inclination: 0.02,
        color: 0x888888, emissive: 0x151515,
        description: 'Bulan terdekat Jupiter yang diketahui.',
      },
    ],
  },

  // ======= SATURNUS: 146 bulan =======
  saturn: {
    totalCount: 146,
    minorCount: 133, // 146 - 13 major
    minorCloudRadius: { inner: 6, outer: 14 },
    majorMoons: [
      {
        name: 'Titan', nameEN: 'Titan',
        radius: 2574.7, displayRadius: 0.35,
        orbitRadius: 6.0, period: 15.945, inclination: 0.33,
        color: 0xdd9944, emissive: 0x2a1a08,
        description: 'Satu-satunya bulan dengan atmosfer tebal. Memiliki danau metana cair di permukaannya.',
      },
      {
        name: 'Rhea', nameEN: 'Rhea',
        radius: 763.8, displayRadius: 0.18,
        orbitRadius: 5.0, period: 4.518, inclination: 0.35,
        color: 0xcccccc, emissive: 0x1a1a1a,
        description: 'Bulan terbesar kedua Saturnus, terdiri dari es dan batu.',
      },
      {
        name: 'Iapetus', nameEN: 'Iapetus',
        radius: 734.5, displayRadius: 0.17,
        orbitRadius: 8.5, period: 79.322, inclination: 15.47,
        color: 0x886644, emissive: 0x151210,
        description: 'Bulan "dua wajah" - satu sisi gelap, sisi lainnya terang.',
      },
      {
        name: 'Dione', nameEN: 'Dione',
        radius: 561.4, displayRadius: 0.15,
        orbitRadius: 4.5, period: 2.737, inclination: 0.02,
        color: 0xdddddd, emissive: 0x1a1a1a,
        description: 'Bulan es dengan tebing-tebing es raksasa di permukaannya.',
      },
      {
        name: 'Tethys', nameEN: 'Tethys',
        radius: 531.1, displayRadius: 0.14,
        orbitRadius: 4.2, period: 1.888, inclination: 1.09,
        color: 0xeeeeee, emissive: 0x1a1a1a,
        description: 'Hampir seluruhnya terdiri dari es air, sangat reflektif.',
      },
      {
        name: 'Enceladus', nameEN: 'Enceladus',
        radius: 252.1, displayRadius: 0.12,
        orbitRadius: 3.8, period: 1.370, inclination: 0.02,
        color: 0xffffff, emissive: 0x202020,
        description: 'Menyemburkan geyser es dari lautan bawah permukaan. Target utama pencarian kehidupan.',
      },
      {
        name: 'Mimas', nameEN: 'Mimas',
        radius: 198.2, displayRadius: 0.1,
        orbitRadius: 3.4, period: 0.942, inclination: 1.53,
        color: 0xbbbbbb, emissive: 0x181818,
        description: 'Dikenal karena kawah Herschel yang membuatnya mirip Death Star.',
      },
      {
        name: 'Hyperion', nameEN: 'Hyperion',
        radius: 135, displayRadius: 0.09,
        orbitRadius: 7.0, period: 21.277, inclination: 0.43,
        color: 0x998866, emissive: 0x151210,
        description: 'Bulan berbentuk tidak beraturan dengan rotasi kacau.',
      },
      {
        name: 'Phoebe', nameEN: 'Phoebe',
        radius: 106.5, displayRadius: 0.08,
        orbitRadius: 10.0, period: 550.31, inclination: 175.3,
        color: 0x555555, emissive: 0x0a0a0a,
        description: 'Bulan retrograd yang mungkin merupakan objek Sabuk Kuiper yang tertangkap.',
      },
      {
        name: 'Janus', nameEN: 'Janus',
        radius: 89.5, displayRadius: 0.07,
        orbitRadius: 3.2, period: 0.695, inclination: 0.16,
        color: 0xaaaaaa, emissive: 0x151515,
        description: 'Berbagi orbit dengan Epimetheus dalam tarian orbital unik.',
      },
      {
        name: 'Epimetheus', nameEN: 'Epimetheus',
        radius: 58.1, displayRadius: 0.06,
        orbitRadius: 3.22, period: 0.694, inclination: 0.35,
        color: 0x999999, emissive: 0x141414,
        description: 'Pasangan orbit Janus, saling bertukar posisi setiap ~4 tahun.',
      },
      {
        name: 'Prometheus', nameEN: 'Prometheus',
        radius: 43.1, displayRadius: 0.06,
        orbitRadius: 3.15, period: 0.613, inclination: 0.0,
        color: 0xbbbbaa, emissive: 0x151514,
        description: 'Bulan "gembala" yang membentuk Cincin F Saturnus.',
      },
      {
        name: 'Pandora', nameEN: 'Pandora',
        radius: 40.7, displayRadius: 0.05,
        orbitRadius: 3.25, period: 0.629, inclination: 0.05,
        color: 0xaaaaaa, emissive: 0x141414,
        description: 'Bulan gembala luar Cincin F.',
      },
    ],
  },

  // ======= URANUS: 28 bulan =======
  uranus: {
    totalCount: 28,
    minorCount: 15, // 28 - 13 major
    minorCloudRadius: { inner: 4.5, outer: 9 },
    majorMoons: [
      {
        name: 'Titania', nameEN: 'Titania',
        radius: 788.4, displayRadius: 0.2,
        orbitRadius: 5.0, period: 8.706, inclination: 0.08,
        color: 0xaab0aa, emissive: 0x181a18,
        description: 'Bulan terbesar Uranus, memiliki ngarai besar di permukaannya.',
      },
      {
        name: 'Oberon', nameEN: 'Oberon',
        radius: 761.4, displayRadius: 0.19,
        orbitRadius: 6.0, period: 13.463, inclination: 0.07,
        color: 0x998888, emissive: 0x151212,
        description: 'Bulan terluar dari lima bulan besar Uranus.',
      },
      {
        name: 'Umbriel', nameEN: 'Umbriel',
        radius: 584.7, displayRadius: 0.16,
        orbitRadius: 4.2, period: 4.144, inclination: 0.13,
        color: 0x666666, emissive: 0x0e0e0e,
        description: 'Bulan tergelap Uranus dengan permukaan penuh kawah.',
      },
      {
        name: 'Ariel', nameEN: 'Ariel',
        radius: 578.9, displayRadius: 0.16,
        orbitRadius: 3.6, period: 2.520, inclination: 0.04,
        color: 0xbbbbcc, emissive: 0x181820,
        description: 'Bulan paling terang dan mungkin paling aktif secara geologis.',
      },
      {
        name: 'Miranda', nameEN: 'Miranda',
        radius: 235.8, displayRadius: 0.12,
        orbitRadius: 3.0, period: 1.413, inclination: 4.34,
        color: 0x999999, emissive: 0x141414,
        description: 'Memiliki permukaan paling ekstrem — tebing setinggi 20 km.',
      },
      {
        name: 'Puck', nameEN: 'Puck',
        radius: 81, displayRadius: 0.07,
        orbitRadius: 2.5, period: 0.762, inclination: 0.32,
        color: 0x777777, emissive: 0x101010,
        description: 'Bulan dalam Uranus yang ditemukan oleh Voyager 2.',
      },
      {
        name: 'Sycorax', nameEN: 'Sycorax',
        radius: 75, displayRadius: 0.07,
        orbitRadius: 8.0, period: 1283.4, inclination: 159.4,
        color: 0xaa5555, emissive: 0x180808,
        description: 'Bulan iregular retrograd terbesar Uranus.',
      },
      {
        name: 'Portia', nameEN: 'Portia',
        radius: 67.6, displayRadius: 0.06,
        orbitRadius: 2.3, period: 0.513, inclination: 0.06,
        color: 0x888888, emissive: 0x121212,
        description: 'Bulan terbesar dalam grup Portia.',
      },
      {
        name: 'Juliet', nameEN: 'Juliet',
        radius: 46.8, displayRadius: 0.05,
        orbitRadius: 2.15, period: 0.493, inclination: 0.07,
        color: 0x888888, emissive: 0x121212,
        description: 'Bulan kecil dalam sistem Uranus.',
      },
      {
        name: 'Caliban', nameEN: 'Caliban',
        radius: 36, displayRadius: 0.05,
        orbitRadius: 7.5, period: 579.73, inclination: 141.5,
        color: 0x666655, emissive: 0x0e0e0c,
        description: 'Bulan iregular retrograd Uranus.',
      },
      {
        name: 'Rosalind', nameEN: 'Rosalind',
        radius: 36, displayRadius: 0.05,
        orbitRadius: 2.08, period: 0.558, inclination: 0.28,
        color: 0x888888, emissive: 0x121212,
        description: 'Bulan dalam kecil Uranus.',
      },
      {
        name: 'Belinda', nameEN: 'Belinda',
        radius: 40.3, displayRadius: 0.05,
        orbitRadius: 2.22, period: 0.624, inclination: 0.03,
        color: 0x888888, emissive: 0x121212,
        description: 'Bagian dari grup Portia.',
      },
      {
        name: 'Desdemona', nameEN: 'Desdemona',
        radius: 32, displayRadius: 0.04,
        orbitRadius: 2.1, period: 0.474, inclination: 0.11,
        color: 0x888888, emissive: 0x121212,
        description: 'Bulan dalam Uranus yang ditemukan oleh Voyager 2.',
      },
    ],
  },

  // ======= NEPTUNUS: 16 bulan =======
  neptune: {
    totalCount: 16,
    minorCount: 8, // 16 - 8 major
    minorCloudRadius: { inner: 4.0, outer: 8 },
    majorMoons: [
      {
        name: 'Triton', nameEN: 'Triton',
        radius: 1353.4, displayRadius: 0.25,
        orbitRadius: 4.5, period: 5.877, inclination: 156.885,
        color: 0xbbccdd, emissive: 0x182028,
        description: 'Bulan terbesar Neptunus, mengorbit retrograd. Mungkin objek Sabuk Kuiper yang tertangkap. Memiliki geyser nitrogen.',
      },
      {
        name: 'Proteus', nameEN: 'Proteus',
        radius: 210, displayRadius: 0.12,
        orbitRadius: 3.5, period: 1.122, inclination: 0.55,
        color: 0x666666, emissive: 0x0e0e0e,
        description: 'Bulan terbesar kedua Neptunus, berbentuk tidak beraturan.',
      },
      {
        name: 'Nereid', nameEN: 'Nereid',
        radius: 170, displayRadius: 0.1,
        orbitRadius: 7.0, period: 360.14, inclination: 7.23,
        color: 0x888888, emissive: 0x121212,
        description: 'Memiliki orbit paling eksentris dari semua bulan yang diketahui.',
      },
      {
        name: 'Larissa', nameEN: 'Larissa',
        radius: 97, displayRadius: 0.07,
        orbitRadius: 3.0, period: 0.555, inclination: 0.21,
        color: 0x777777, emissive: 0x101010,
        description: 'Bulan dalam Neptunus dengan bentuk tidak beraturan.',
      },
      {
        name: 'Despina', nameEN: 'Despina',
        radius: 75, displayRadius: 0.06,
        orbitRadius: 2.6, period: 0.335, inclination: 0.07,
        color: 0x888888, emissive: 0x121212,
        description: 'Bulan gembala yang terkait dengan cincin Neptunus.',
      },
      {
        name: 'Galatea', nameEN: 'Galatea',
        radius: 88, displayRadius: 0.06,
        orbitRadius: 2.4, period: 0.429, inclination: 0.05,
        color: 0x777777, emissive: 0x101010,
        description: 'Bulan gembala Cincin Adams Neptunus.',
      },
      {
        name: 'Thalassa', nameEN: 'Thalassa',
        radius: 41, displayRadius: 0.04,
        orbitRadius: 2.2, period: 0.311, inclination: 0.14,
        color: 0x888888, emissive: 0x121212,
        description: 'Bulan dalam kecil Neptunus.',
      },
      {
        name: 'Naiad', nameEN: 'Naiad',
        radius: 33, displayRadius: 0.04,
        orbitRadius: 2.0, period: 0.294, inclination: 4.75,
        color: 0x888888, emissive: 0x121212,
        description: 'Bulan terdekat Neptunus yang diketahui.',
      },
    ],
  },

  // ======= PLUTO: 5 bulan =======
  pluto: {
    totalCount: 5,
    minorCount: 2, // 5 - 3 major
    minorCloudRadius: { inner: 3.2, outer: 4.5 },
    majorMoons: [
      {
        name: 'Charon', nameEN: 'Charon',
        radius: 606, displayRadius: 0.15,
        orbitRadius: 1.2, period: 6.387, inclination: 0.08,
        color: 0x998877, emissive: 0x151210,
        description: 'Bulan terbesar Pluto, sangat besar sehingga membentuk sistem planet ganda dengan Pluto.',
      },
      {
        name: 'Nix', nameEN: 'Nix',
        radius: 49.8, displayRadius: 0.05,
        orbitRadius: 2.2, period: 24.8, inclination: 0.13,
        color: 0xaaaaaa, emissive: 0x151515,
        description: 'Bulan kecil Pluto yang ditemukan pada tahun 2005.',
      },
      {
        name: 'Hydra', nameEN: 'Hydra',
        radius: 50.9, displayRadius: 0.05,
        orbitRadius: 2.8, period: 38.2, inclination: 0.24,
        color: 0xbbbbbb, emissive: 0x151515,
        description: 'Bulan terluar Pluto yang mengorbit di luar Nix.',
      },
    ],
  },
};
