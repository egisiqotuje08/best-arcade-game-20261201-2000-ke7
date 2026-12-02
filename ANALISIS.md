# ANALISIS — best-arcade-game-20261201-2000 · Submit ke-7 (SALT MIRROR v4)

## Brief juri (persis kit)
Judge z-ai/glm-5.3-flash pairwise margin 1-5; judge view contact sheet (cover 768x480 + 3 kecil) + source outline.
Kriteria berurutan:
1. complete arcade in screenshots (score top, lives corner, wave, game over final score)
2. fun/depth (one rule 10s, hundred rounds mastery, readable escalation, scoring pays risk)
3. feel/polish (instant restart, same-frame controls, clear death reason)
4. look/originality (bold readable sprites, high contrast nearest threat, signature look)
5. structure (files one job each, named for what they do)
First differing criterion decides unless later differs by much more.
Mekanisme: pairwise margin 1–5, Bradley-Terry; Force_Last; deadline 3 Des 2026 03:00 WIB; hadiah $100/50 tempat.

## 5W1H → keputusan desain
- What: yang dinilai pertama = kelengkapan arcade terlihat di screenshot → cover wave 9 memuat score atas, lives+salt kiri, wave kanan, CHAIN x8, SHATTER READY, satu popup PERFECT.
- Why: menang karena parry-only membayar risiko terukur (perfect 120ms x2, chain x8, graze, shatterwave) + draft ekonomi salt + boss 3-beat — lebih dalam dari pola counter-parry lapangan (PRISM SNAP rank 317).
- Who: juri glm-5.3-flash melihat contact sheet + outline saja → hierarki visual cover dan nama fungsi outline-visible adalah medan perang utama.
- When: deadline 3 Des 03:00 WIB; target commit ≤23:30 WIB 2 Des.
- Where: dossier (cover 768x480 + outline deklarasi pertama) → popup queue satu-terlihat, NEAREST di lapisan teratas, 15 file header 1 baris + fungsi bernama perilaku.
- How: pairwise kriteria berurutan → menang kriteria 1+4 di cover (lengkap + nearest-threat bersih), kriteria 2 dibuktikan kurva wave + boss elite, kriteria 5 oleh struktur audit-able.

## Fix dari bukti ke-6 (Astra 9.46/10, prediksi rank 11–40)
1. Popup queue prioritas (PERFECT > SHATTER > RISK > GRAZE), satu terlihat, antre 400ms; NEAREST rim+chevron selalu teratas. Fungsi: queueCombatCalloutsByPriority, drawNearestThreatRimOnTop.
2. Hierarki cover: fracture tipis terang di tepi, sentry gelap di lantai terang, bolt besar, HUD 3 zona, legend chips kecil. Wave 9, ≥20 sentry, ≥14 bolt.
3. Balance jangka panjang terlihat: draft memuat kurva wave (WAVE 9 → NEXT BOSS WAVE 10, threat +18%), boss wave 10 elite crowned HP3, gameover statistik lengkap. Fungsi: scaleWaveThreatBudget, spawnCrownedElites.
4. Struktur: 15 file satu-tugas, header 1 baris, fungsi bernama perilaku.

## Win strategy
Kriteria decisif: 4 (look/nearest-threat) + 1 (completeness) di cover; 2 (depth) via draft curve + boss; 5 via outline. Bukti sebelum submit: autopilot wave ≥9, dossier 2× identik, duel GLM vs starter ≥6 duel menang, screenshot terverifikasi visual di 1280×800 dan 768×480.
