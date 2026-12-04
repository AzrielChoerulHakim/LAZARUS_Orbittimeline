# Orbit Timeline — baseline terkunci, revisi identitas 2

Status LOCKED setelah revisi yang diotorisasi pemilik pada 4 Desember 2026. Baseline sebelumnya: `3696cace32c286b67f6bd922e4f4bd6586e702ce`. Entry point index.html.

CV riset kebijakan: kronologi dibaca seperti daftar berkas kerja, setiap tahap memiliki contoh keluaran yang nyata dan jelas berstatus simulasi.

Tipografi: Atkinson Hyperlegible. Palet dan mekanisme visual utama dipertahankan. Perubahan hanya pematangan profil, artefak ilustratif, diksi, hierarki type, serta koreksi teknis yang terkait. Jangan redesign atau mengganti identitas tanpa instruksi eksplisit. Tidak ada klaim klien nyata. Lihat TYPE_SPEC.md dan TONE_OF_VOICE.md untuk keputusan terbaru. Dokumen kontrak lama jika ada merupakan arsip historis. Penguncian bukan branch protection, dan bukan pengesahan QA. Browser, pemuatan foto/font, serta visual QA belum dinyatakan lolos.

## Revisi komposisi visual r3
Otorisasi pemilik 4 Desember 2026: Replace arbitrary round portrait crop with natural 3:2 print. Radial navigator simplified to a single orbit plus subtle inner guide; nodes are flat, active dot not oversized glow, 44px targets kept. Central type and mobile sticky footprint reduced; reading notes use whitespace rather than boxed border.
Baseline sebelumnya: `f406e4102c47808974a3509a201893513f1dd606`. Palet, type family, substansi dan interaksi dominan dipertahankan. QA visual manual belum disahkan.

## R4 — layout only
# Orbit Timeline / layout r4

Owner expressly requested layout only. Prior baseline c167b2ace910c13341a9f28cf5d764a1dfddc472. CSS-only change: narrower photo, aligned profile and opening, two-column year/content reading ledger, optically balanced wheel and chapters, deliberate mobile reading composition with reduced sticky footprint. Original typography, colors, photo, text, six-stage geometry and JavaScript preserved byte-for-byte. No new animations or content. Visual/mobile inspection pending. Lock retained.

## R5 — mobile layout only
# Orbit Timeline — mobile layout r5

Owner screenshot 4 December 2026 shows upper part of sticky wheel cut and ledger passing behind it; the year column also wraps. Root layout conflict: a sticky wheel in a single-column flow occupies the same horizontal reading area. Fix: mobile <=799px normal-flow wheel with reserved space, 44px targets and a full-width chronology below; compact chapter spacing and unbroken year label. Desktop side-by-side sticky remains as before, short-height desktop stays static. The wheel no longer follows the viewport on phones, but rotation logic, controls, typography, colors, text, assets and all HTML body/JS are unchanged. Prior baseline b04ca631b99615aefb271ffe5a7ed20029a73d3e. Screenshot-based report, not independently rendered sign-off. Automated geometry QA configured; physical Android browser check pending.
