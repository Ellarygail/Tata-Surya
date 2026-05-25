/**
 * ============================================================
 *  SIMULASI TATA SURYA - Mesin Fisika (Physics Engine)
 * ============================================================
 * 
 *  Implementasi C++ untuk simulasi gravitasi N-body dan
 *  mekanika orbit Kepler dalam sistem tata surya.
 * 
 *  Fitur:
 *  - Gravitasi Newton (F = G*m1*m2/r²)
 *  - Integrasi Velocity-Verlet untuk presisi tinggi
 *  - Data orbital realistis untuk 8 planet + Matahari
 *  - Perhitungan posisi berdasarkan elemen orbit Kepler
 *  - Konversi koordinat ekliptik ke kartesian
 * 
 *  Kompilasi: g++ -O2 -std=c++17 solar_system_physics.cpp -o solar_sim
 *  Eksekusi:  ./solar_sim
 * 
 *  (c) 2026 - Simulasi Tata Surya
 * ============================================================
 */

#include <iostream>
#include <cmath>
#include <vector>
#include <string>
#include <iomanip>
#include <array>
#include <chrono>

// ==================== KONSTANTA FISIKA ====================

namespace Constants {
    // Konstanta Gravitasi Universal (m³/(kg·s²))
    constexpr double G = 6.67430e-11;
    
    // Satuan Astronomi dalam meter
    constexpr double AU = 1.496e+11;
    
    // Massa Matahari (kg)
    constexpr double SOLAR_MASS = 1.989e+30;
    
    // Hari dalam detik
    constexpr double DAY_SECONDS = 86400.0;
    
    // Tahun dalam detik
    constexpr double YEAR_SECONDS = 365.25 * DAY_SECONDS;
    
    // Pi
    constexpr double PI = 3.14159265358979323846;
    constexpr double TWO_PI = 2.0 * PI;
    constexpr double DEG_TO_RAD = PI / 180.0;
}

// ==================== STRUKTUR VEKTOR 3D ====================

struct Vec3 {
    double x, y, z;
    
    Vec3() : x(0), y(0), z(0) {}
    Vec3(double x, double y, double z) : x(x), y(y), z(z) {}
    
    Vec3 operator+(const Vec3& v) const { return {x + v.x, y + v.y, z + v.z}; }
    Vec3 operator-(const Vec3& v) const { return {x - v.x, y - v.y, z - v.z}; }
    Vec3 operator*(double s) const { return {x * s, y * s, z * s}; }
    Vec3 operator/(double s) const { return {x / s, y / s, z / s}; }
    
    Vec3& operator+=(const Vec3& v) { x += v.x; y += v.y; z += v.z; return *this; }
    Vec3& operator-=(const Vec3& v) { x -= v.x; y -= v.y; z -= v.z; return *this; }
    Vec3& operator*=(double s) { x *= s; y *= s; z *= s; return *this; }
    
    double magnitude() const { return std::sqrt(x*x + y*y + z*z); }
    double magnitudeSquared() const { return x*x + y*y + z*z; }
    
    Vec3 normalized() const {
        double mag = magnitude();
        if (mag < 1e-15) return {0, 0, 0};
        return *this / mag;
    }
    
    double dot(const Vec3& v) const { return x*v.x + y*v.y + z*v.z; }
    
    Vec3 cross(const Vec3& v) const {
        return {
            y * v.z - z * v.y,
            z * v.x - x * v.z,
            x * v.y - y * v.x
        };
    }
    
    friend std::ostream& operator<<(std::ostream& os, const Vec3& v) {
        os << "(" << std::fixed << std::setprecision(4) 
           << v.x << ", " << v.y << ", " << v.z << ")";
        return os;
    }
};

// ==================== ELEMEN ORBIT KEPLER ====================

struct OrbitalElements {
    double semiMajorAxis;     // Sumbu semi-mayor (AU)
    double eccentricity;      // Eksentrisitas
    double inclination;       // Inklinasi (derajat)
    double longitudeAscNode;  // Bujur simpul naik (derajat)
    double argPerihelion;     // Argumen perihelion (derajat)
    double meanAnomaly0;      // Anomali rata-rata pada epoch (derajat)
    double orbitalPeriod;     // Periode orbit (tahun Bumi)
};

// ==================== DATA BENDA LANGIT ====================

struct CelestialBody {
    std::string name;
    std::string nameID;       // Indonesia
    double mass;              // Massa (kg)
    double radius;            // Radius (km)
    double rotationPeriod;    // Periode rotasi (jam)
    Vec3 position;            // Posisi (AU)
    Vec3 velocity;            // Kecepatan (AU/hari)
    Vec3 acceleration;        // Akselerasi
    OrbitalElements orbit;    // Elemen orbit
    
    // Warna RGB untuk visualisasi
    std::array<int, 3> color;
};

// ==================== MESIN FISIKA TATA SURYA ====================

class SolarSystemPhysics {
private:
    std::vector<CelestialBody> bodies;
    double simulationTime;    // Waktu simulasi (hari)
    double timeStep;          // Langkah waktu (hari)
    
public:
    SolarSystemPhysics() : simulationTime(0), timeStep(1.0) {
        initializeSolarSystem();
    }
    
    /**
     * Inisialisasi semua benda langit dengan data orbital realistis
     */
    void initializeSolarSystem() {
        bodies.clear();
        
        // ======= MATAHARI =======
        CelestialBody sun;
        sun.name = "Sun";
        sun.nameID = "Matahari";
        sun.mass = Constants::SOLAR_MASS;
        sun.radius = 696340.0;
        sun.rotationPeriod = 609.12;  // ~25.38 hari
        sun.position = {0, 0, 0};
        sun.velocity = {0, 0, 0};
        sun.acceleration = {0, 0, 0};
        sun.orbit = {0, 0, 0, 0, 0, 0, 0};
        sun.color = {255, 215, 0};
        bodies.push_back(sun);
        
        // ======= MERKURIUS =======
        CelestialBody mercury;
        mercury.name = "Mercury";
        mercury.nameID = "Merkurius";
        mercury.mass = 3.301e+23;
        mercury.radius = 2439.7;
        mercury.rotationPeriod = 1407.6;
        mercury.orbit = {
            0.38709927,    // semi-major axis (AU)
            0.20563593,    // eccentricity
            7.00497902,    // inclination (deg)
            48.33076593,   // longitude ascending node (deg)
            77.45779628,   // argument perihelion (deg)
            174.796,       // mean anomaly at epoch (deg)
            0.2408467      // orbital period (years)
        };
        mercury.color = {169, 169, 169};
        bodies.push_back(mercury);
        
        // ======= VENUS =======
        CelestialBody venus;
        venus.name = "Venus";
        venus.nameID = "Venus";
        venus.mass = 4.867e+24;
        venus.radius = 6051.8;
        venus.rotationPeriod = -5832.5;  // Rotasi retrograd
        venus.orbit = {
            0.72333566,
            0.00677672,
            3.39467605,
            76.67984255,
            131.60246718,
            50.115,
            0.61519726
        };
        venus.color = {218, 165, 32};
        bodies.push_back(venus);
        
        // ======= BUMI =======
        CelestialBody earth;
        earth.name = "Earth";
        earth.nameID = "Bumi";
        earth.mass = 5.972e+24;
        earth.radius = 6371.0;
        earth.rotationPeriod = 23.9345;
        earth.orbit = {
            1.00000261,
            0.01671123,
            0.00001531,
            -11.26064,
            102.93768193,
            357.51716,
            1.0000174
        };
        earth.color = {65, 105, 225};
        bodies.push_back(earth);
        
        // ======= MARS =======
        CelestialBody mars;
        mars.name = "Mars";
        mars.nameID = "Mars";
        mars.mass = 6.417e+23;
        mars.radius = 3389.5;
        mars.rotationPeriod = 24.6229;
        mars.orbit = {
            1.52371034,
            0.09339410,
            1.84969142,
            49.55953891,
            -23.94362959,
            19.373,
            1.8808476
        };
        mars.color = {205, 92, 92};
        bodies.push_back(mars);
        
        // ======= JUPITER =======
        CelestialBody jupiter;
        jupiter.name = "Jupiter";
        jupiter.nameID = "Jupiter";
        jupiter.mass = 1.898e+27;
        jupiter.radius = 69911.0;
        jupiter.rotationPeriod = 9.925;
        jupiter.orbit = {
            5.20288700,
            0.04838624,
            1.30439695,
            100.47390909,
            14.72847983,
            20.020,
            11.862615
        };
        jupiter.color = {210, 105, 30};
        bodies.push_back(jupiter);
        
        // ======= SATURNUS =======
        CelestialBody saturn;
        saturn.name = "Saturn";
        saturn.nameID = "Saturnus";
        saturn.mass = 5.683e+26;
        saturn.radius = 58232.0;
        saturn.rotationPeriod = 10.656;
        saturn.orbit = {
            9.53667594,
            0.05386179,
            2.48599187,
            113.66242448,
            92.59887831,
            317.020,
            29.447498
        };
        saturn.color = {218, 165, 32};
        bodies.push_back(saturn);
        
        // ======= URANUS =======
        CelestialBody uranus;
        uranus.name = "Uranus";
        uranus.nameID = "Uranus";
        uranus.mass = 8.681e+25;
        uranus.radius = 25362.0;
        uranus.rotationPeriod = -17.24;  // Rotasi retrograd
        uranus.orbit = {
            19.18916464,
            0.04725744,
            0.77263783,
            74.01692503,
            170.95427630,
            142.238600,
            84.016846
        };
        uranus.color = {64, 224, 208};
        bodies.push_back(uranus);
        
        // ======= NEPTUNUS =======
        CelestialBody neptune;
        neptune.name = "Neptune";
        neptune.nameID = "Neptunus";
        neptune.mass = 1.024e+26;
        neptune.radius = 24622.0;
        neptune.rotationPeriod = 16.11;
        neptune.orbit = {
            30.06992276,
            0.00859048,
            1.77004347,
            131.78422574,
            44.96476227,
            256.228,
            164.8
        };
        neptune.color = {65, 105, 225};
        bodies.push_back(neptune);
        
        // Hitung posisi awal menggunakan elemen orbit Kepler
        for (size_t i = 1; i < bodies.size(); i++) {
            calculateKeplerianPosition(bodies[i], 0.0);
        }
    }
    
    /**
     * Menyelesaikan persamaan Kepler: M = E - e·sin(E)
     * Menggunakan metode Newton-Raphson
     */
    double solveKepler(double M, double e, int maxIterations = 100, double tolerance = 1e-12) {
        // Normalisasi M ke [0, 2π]
        M = std::fmod(M, Constants::TWO_PI);
        if (M < 0) M += Constants::TWO_PI;
        
        // Tebakan awal
        double E = M;
        if (e > 0.8) E = Constants::PI;
        
        for (int i = 0; i < maxIterations; i++) {
            double dE = (E - e * std::sin(E) - M) / (1.0 - e * std::cos(E));
            E -= dE;
            if (std::abs(dE) < tolerance) break;
        }
        
        return E;
    }
    
    /**
     * Menghitung posisi planet berdasarkan elemen orbit Kepler
     * pada waktu tertentu (dalam hari dari epoch)
     */
    void calculateKeplerianPosition(CelestialBody& body, double daysSinceEpoch) {
        const auto& orb = body.orbit;
        
        if (orb.orbitalPeriod <= 0) return;
        
        // Menghitung anomali rata-rata
        double n = Constants::TWO_PI / (orb.orbitalPeriod * 365.25);  // Gerak rata-rata (rad/hari)
        double M = (orb.meanAnomaly0 * Constants::DEG_TO_RAD) + n * daysSinceEpoch;
        
        // Menyelesaikan persamaan Kepler untuk anomali eksentrik
        double E = solveKepler(M, orb.eccentricity);
        
        // Menghitung anomali sejati (true anomaly)
        double cosE = std::cos(E);
        double sinE = std::sin(E);
        double e = orb.eccentricity;
        
        double trueAnomaly = std::atan2(
            std::sqrt(1.0 - e * e) * sinE,
            cosE - e
        );
        
        // Jarak dari fokus
        double r = orb.semiMajorAxis * (1.0 - e * cosE);
        
        // Posisi dalam bidang orbit
        double xOrbit = r * std::cos(trueAnomaly);
        double yOrbit = r * std::sin(trueAnomaly);
        
        // Konversi ke koordinat 3D menggunakan elemen orbit
        double omega = orb.argPerihelion * Constants::DEG_TO_RAD;
        double Omega = orb.longitudeAscNode * Constants::DEG_TO_RAD;
        double incl = orb.inclination * Constants::DEG_TO_RAD;
        
        double cosOmega = std::cos(Omega);
        double sinOmega = std::sin(Omega);
        double cosomega = std::cos(omega);
        double sinomega = std::sin(omega);
        double cosIncl = std::cos(incl);
        double sinIncl = std::sin(incl);
        
        // Matriks rotasi dari bidang orbit ke ekliptik
        body.position.x = (cosOmega * cosomega - sinOmega * sinomega * cosIncl) * xOrbit +
                          (-cosOmega * sinomega - sinOmega * cosomega * cosIncl) * yOrbit;
        
        body.position.y = (sinOmega * cosomega + cosOmega * sinomega * cosIncl) * xOrbit +
                          (-sinOmega * sinomega + cosOmega * cosomega * cosIncl) * yOrbit;
        
        body.position.z = (sinomega * sinIncl) * xOrbit +
                          (cosomega * sinIncl) * yOrbit;
    }
    
    /**
     * Menghitung gaya gravitasi N-body
     */
    Vec3 computeGravitationalAcceleration(int bodyIndex) {
        Vec3 accel;
        const auto& body = bodies[bodyIndex];
        
        for (size_t j = 0; j < bodies.size(); j++) {
            if (static_cast<int>(j) == bodyIndex) continue;
            
            Vec3 r = bodies[j].position - body.position;
            double distAU = r.magnitude();
            
            if (distAU < 1e-10) continue;
            
            // Konversi ke SI
            double distM = distAU * Constants::AU;
            
            // a = G * M_j / r² * r̂
            double aMag = Constants::G * bodies[j].mass / (distM * distM);
            
            // Konversi kembali ke AU/hari²
            double aAU = aMag / Constants::AU * Constants::DAY_SECONDS * Constants::DAY_SECONDS;
            
            accel += r.normalized() * aAU;
        }
        
        return accel;
    }
    
    /**
     * Langkah integrasi menggunakan metode Velocity-Verlet
     * (orde 2, simplectic - menjaga energi)
     */
    void stepVelocityVerlet() {
        // Langkah 1: Hitung setengah langkah kecepatan
        for (size_t i = 1; i < bodies.size(); i++) {
            bodies[i].velocity += bodies[i].acceleration * (timeStep * 0.5);
        }
        
        // Langkah 2: Perbarui posisi
        for (size_t i = 1; i < bodies.size(); i++) {
            bodies[i].position += bodies[i].velocity * timeStep;
        }
        
        // Langkah 3: Hitung akselerasi baru
        for (size_t i = 1; i < bodies.size(); i++) {
            bodies[i].acceleration = computeGravitationalAcceleration(i);
        }
        
        // Langkah 4: Selesaikan langkah kecepatan
        for (size_t i = 1; i < bodies.size(); i++) {
            bodies[i].velocity += bodies[i].acceleration * (timeStep * 0.5);
        }
        
        simulationTime += timeStep;
    }
    
    /**
     * Update menggunakan model Kepler (lebih stabil untuk simulasi jangka panjang)
     */
    void stepKeplerian(double dt) {
        simulationTime += dt;
        for (size_t i = 1; i < bodies.size(); i++) {
            calculateKeplerianPosition(bodies[i], simulationTime);
        }
    }
    
    /**
     * Menghitung energi total sistem (untuk verifikasi)
     */
    double computeTotalEnergy() {
        double E = 0;
        
        // Energi kinetik
        for (size_t i = 1; i < bodies.size(); i++) {
            double v = bodies[i].velocity.magnitude() * Constants::AU / Constants::DAY_SECONDS;
            E += 0.5 * bodies[i].mass * v * v;
        }
        
        // Energi potensial
        for (size_t i = 0; i < bodies.size(); i++) {
            for (size_t j = i + 1; j < bodies.size(); j++) {
                Vec3 r = bodies[j].position - bodies[i].position;
                double dist = r.magnitude() * Constants::AU;
                if (dist > 0) {
                    E -= Constants::G * bodies[i].mass * bodies[j].mass / dist;
                }
            }
        }
        
        return E;
    }
    
    /**
     * Menghitung kecepatan orbital
     */
    double computeOrbitalVelocity(int bodyIndex) {
        if (bodyIndex == 0) return 0;
        double r = bodies[bodyIndex].position.magnitude() * Constants::AU;
        return std::sqrt(Constants::G * Constants::SOLAR_MASS / r);
    }
    
    /**
     * Cetak status semua benda langit
     */
    void printStatus() {
        std::cout << "\n╔══════════════════════════════════════════════════════════════════╗\n";
        std::cout << "║              SIMULASI TATA SURYA - Status                       ║\n";
        std::cout << "║  Waktu Simulasi: " << std::fixed << std::setprecision(1) 
                  << simulationTime << " hari (" 
                  << std::setprecision(3) << simulationTime / 365.25 << " tahun)"
                  << std::string(19 - std::to_string(static_cast<int>(simulationTime)).length(), ' ') << "║\n";
        std::cout << "╠══════════════════════════════════════════════════════════════════╣\n";
        
        std::cout << "║ " << std::left << std::setw(12) << "Planet"
                  << std::right
                  << std::setw(12) << "X (AU)"
                  << std::setw(12) << "Y (AU)"
                  << std::setw(12) << "Z (AU)"
                  << std::setw(12) << "Jarak (AU)"
                  << "   ║\n";
        std::cout << "╠══════════════════════════════════════════════════════════════════╣\n";
        
        for (size_t i = 0; i < bodies.size(); i++) {
            const auto& b = bodies[i];
            double dist = b.position.magnitude();
            
            std::cout << "║ " << std::left << std::setw(12) << b.nameID
                      << std::right << std::fixed << std::setprecision(4)
                      << std::setw(12) << b.position.x
                      << std::setw(12) << b.position.y
                      << std::setw(12) << b.position.z
                      << std::setw(12) << dist
                      << "   ║\n";
        }
        
        std::cout << "╚══════════════════════════════════════════════════════════════════╝\n";
    }
    
    // Getter
    const std::vector<CelestialBody>& getBodies() const { return bodies; }
    double getSimulationTime() const { return simulationTime; }
    void setTimeStep(double dt) { timeStep = dt; }
};

// ==================== PROGRAM UTAMA ====================

int main() {
    std::cout << R"(
    ╔══════════════════════════════════════════════╗
    ║                                              ║
    ║       ☀  SIMULASI TATA SURYA  ☀              ║
    ║       Mesin Fisika Gravitasi C++             ║
    ║                                              ║
    ║  Gravitasi Newton + Orbit Kepler             ║
    ║  8 Planet + Matahari                         ║
    ║  Integrasi Velocity-Verlet                   ║
    ║                                              ║
    ╚══════════════════════════════════════════════╝
    )" << std::endl;
    
    SolarSystemPhysics simulation;
    
    // Tampilkan posisi awal
    std::cout << "=== POSISI AWAL (Epoch) ===" << std::endl;
    simulation.printStatus();
    
    // Simulasi 1 tahun Bumi (365.25 hari)
    std::cout << "\n>>> Menjalankan simulasi selama 1 tahun Bumi...\n" << std::endl;
    
    auto start = std::chrono::high_resolution_clock::now();
    
    double totalDays = 365.25;
    double dt = 1.0;  // Langkah 1 hari
    int steps = static_cast<int>(totalDays / dt);
    
    for (int i = 0; i < steps; i++) {
        simulation.stepKeplerian(dt);
        
        // Cetak setiap 90 hari
        if ((i + 1) % 90 == 0) {
            std::cout << "--- Hari " << (i + 1) << " ---";
            simulation.printStatus();
        }
    }
    
    auto end = std::chrono::high_resolution_clock::now();
    auto duration = std::chrono::duration_cast<std::chrono::microseconds>(end - start);
    
    std::cout << "\n=== POSISI AKHIR (Setelah 1 Tahun) ===" << std::endl;
    simulation.printStatus();
    
    std::cout << "\n✓ Simulasi selesai dalam " << duration.count() / 1000.0 << " ms" << std::endl;
    std::cout << "✓ Total langkah waktu: " << steps << std::endl;
    std::cout << "✓ Resolusi temporal: " << dt << " hari/langkah" << std::endl;
    
    // Cetak informasi planet
    std::cout << "\n╔══════════════════════════════════════════════════════════════════╗\n";
    std::cout << "║                   INFORMASI PLANET                              ║\n";
    std::cout << "╠══════════════════════════════════════════════════════════════════╣\n";
    
    const auto& bodies = simulation.getBodies();
    for (size_t i = 1; i < bodies.size(); i++) {
        const auto& b = bodies[i];
        std::cout << "║ " << std::left << std::setw(12) << b.nameID
                  << " | Massa: " << std::scientific << std::setprecision(3) << b.mass << " kg"
                  << " | Radius: " << std::fixed << std::setprecision(0) << b.radius << " km"
                  << std::endl;
        std::cout << "║" << std::string(14, ' ')
                  << "| Periode Orbit: " << std::setprecision(3) << b.orbit.orbitalPeriod << " tahun"
                  << " | Eksentrisitas: " << std::setprecision(6) << b.orbit.eccentricity
                  << std::endl;
        std::cout << "╠══════════════════════════════════════════════════════════════════╣\n";
    }
    std::cout << "╚══════════════════════════════════════════════════════════════════╝\n";
    
    return 0;
}
