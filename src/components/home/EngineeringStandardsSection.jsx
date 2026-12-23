import { useState } from "react";
import { Container, Section } from "../ui/LayoutPrimitives";
import { Icon } from "../icons/Icon";
import { useLanguage } from "../../context/LanguageContext";

const STANDARD_PILLARS = [
  {
    id: "architecture",
    code: "STD-01",
    icon: "code",
    titleEn: "Modular & Maintainable Code",
    titleId: "Kode Modular & Terstruktur",
    summaryEn:
      "Consistent architecture designed for long-term readability, clean diffs, and safe team handoffs.",
    summaryId:
      "Arsitektur konsisten yang mudah dibaca, aman dikembangkan ulang, dan siap diserahterimakan ke tim.",
    checksEn: [
      "Single-responsibility components with strict separation between UI, state, and data layers",
      "Strict linting, consistent naming conventions, and modular file boundaries",
      "Additive, backward-compatible database schemas with clear migration history",
    ],
    checksId: [
      "Komponen terfokus dengan pemisahan jelas antara UI, state, dan lapisan data",
      "Standar linting ketat, penamaan konsisten, serta batas modul yang bersih",
      "Skema database aditif yang kompatibel mundur dengan riwayat migrasi terstruktur",
    ],
  },
  {
    id: "security",
    code: "STD-02",
    icon: "shield",
    titleEn: "Application & Data Security",
    titleId: "Keamanan Aplikasi & Data",
    summaryEn:
      "Defense-in-depth enforced at both database and application boundaries to protect sensitive records.",
    summaryId:
      "Proteksi berlapis pada sisi database dan aplikasi untuk menjaga kerahasiaan data pengguna.",
    checksEn: [
      "Row Level Security (RLS) enforced at the database layer with least-privilege policies",
      "Strict separation between public read scopes and role-verified admin operations",
      "Zero secret credentials, private tokens, or service keys exposed in client bundles",
    ],
    checksId: [
      "Row Level Security (RLS) aktif pada seluruh tabel dengan prinsip akses minimum",
      "Pemisahan tegas antara data publik terverifikasi dan hak akses admin terautentikasi",
      "Tidak ada kredensial rahasia atau service key yang bocor ke bundle client",
    ],
  },
  {
    id: "reliability",
    code: "STD-03",
    icon: "lock",
    titleEn: "Input Validation & Integrity",
    titleId: "Validasi Input & Integritas",
    summaryEn:
      "Predictable API contracts and explicit error handling that prevent malformed writes or silent failures.",
    summaryId:
      "Kontrak API terukur dan penanganan error eksplisit untuk mencegah data rusak atau gagal diam-diam.",
    checksEn: [
      "Schema validation and sanitized payloads on every form submission and admin mutation",
      "Explicit loading, empty, error, and confirmation states for destructive actions",
      "Safe media upload pipelines with controlled storage buckets and MIME handling",
    ],
    checksId: [
      "Validasi skema dan sanitasi payload pada setiap form dan mutasi data admin",
      "Status loading, kosong, error, dan konfirmasi eksplisit sebelum aksi hapus data",
      "Alur unggah media aman dengan kontrol bucket penyimpanan dan validasi berkas",
    ],
  },
  {
    id: "verification",
    code: "STD-04",
    icon: "layers",
    titleEn: "Automated QA & Accessibility",
    titleId: "QA Otomatis & Aksesibilitas",
    summaryEn:
      "Every release passes multi-viewport layout audits, keyboard checks, and bundle budgets before deploy.",
    summaryId:
      "Setiap rilis melewati audit tampilan lintas ukuran layar, navigasi keyboard, dan efisiensi bundle.",
    checksEn: [
      "Automated multi-viewport responsive audits across mobile, tablet, and desktop breakpoints",
      "WCAG AA contrast compliance, visible focus states, and >= 44px touch targets",
      "Code-split admin routes and optimized assets for fast initial page loads",
    ],
    checksId: [
      "Audit responsif otomatis di berbagai ukuran mobile, tablet, hingga desktop",
      "Kepatuhan kontras WCAG AA, indikator fokus keyboard jelas, dan area sentuh >= 44px",
      "Pemisahan chunk rute admin dan aset teroptimasi untuk waktu muat yang cepat",
    ],
  },
];

export function EngineeringStandardsSection() {
  const { language, t } = useLanguage();
  const [selectedId, setSelectedId] = useState("architecture");
  const isEn = language === "en";

  const active =
    STANDARD_PILLARS.find((item) => item.id === selectedId) ||
    STANDARD_PILLARS[0];
  const activeTitle = isEn ? active.titleEn : active.titleId;
  const activeSummary = isEn ? active.summaryEn : active.summaryId;
  const activeChecks = isEn ? active.checksEn : active.checksId;

  return (
    <Section id="standards" bordered>
      <Container>
        <div className="mb-12 max-w-2xl">
          <h2 className="editorial-h2">
            {t("standards_title", "Engineering & security standards")}
          </h2>
          <p className="editorial-prose mt-3">
            {t(
              "standards_subtitle",
              "Clean architecture and defensive security practices built into every layer of the codebase."
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          <div
            className="divide-y border-t border-b lg:col-span-5"
            style={{ borderColor: "var(--line)" }}
          >
            {STANDARD_PILLARS.map((item) => {
              const isSelected = item.id === active.id;
              const title = isEn ? item.titleEn : item.titleId;

              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(item.id)}
                  className="flex min-h-[64px] w-full cursor-pointer items-center justify-between gap-4 px-3 py-4 text-left transition-colors duration-150 hover:bg-[var(--surface-alt)]"
                  style={{
                    backgroundColor: isSelected
                      ? "var(--surface-alt)"
                      : "transparent",
                  }}
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span
                      className="font-mono text-xs tabular-nums"
                      style={{
                        color: isSelected ? "var(--ink)" : "var(--muted)",
                      }}
                    >
                      {item.code}
                    </span>
                    <span
                      className="truncate text-base font-medium"
                      style={{ color: "var(--ink)" }}
                    >
                      {title}
                    </span>
                  </div>
                  <Icon
                    name="chevron-right"
                    size={16}
                    className={`shrink-0 transition-transform duration-150 ${
                      isSelected ? "translate-x-0.5" : ""
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div
            className="rounded-md border p-6 sm:p-8 lg:col-span-7"
            style={{
              borderColor: "var(--line)",
              backgroundColor: "var(--surface)",
            }}
          >
            <div className="flex items-center justify-between gap-4">
              <span
                className="inline-flex items-center gap-2 rounded border px-2.5 py-1 font-mono text-xs"
                style={{
                  borderColor: "var(--line)",
                  backgroundColor: "var(--surface-alt)",
                  color: "var(--ink)",
                }}
              >
                <Icon name={active.icon} size={14} />
                <span>{active.code}</span>
              </span>
              <span
                className="font-mono text-xs"
                style={{ color: "var(--muted)" }}
              >
                {isEn ? "Verified practice" : "Praktik terverifikasi"}
              </span>
            </div>

            <h3
              className="mt-5 text-xl font-medium tracking-tight sm:text-2xl"
              style={{ color: "var(--ink)" }}
            >
              {activeTitle}
            </h3>

            <p className="editorial-prose mt-3">{activeSummary}</p>

            <ul
              className="mt-6 divide-y border-t"
              style={{ borderColor: "var(--line)" }}
            >
              {activeChecks.map((check, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 py-3.5 text-sm leading-relaxed"
                  style={{ borderColor: "var(--line)", color: "var(--ink)" }}
                >
                  <span
                    className="mt-0.5 shrink-0"
                    style={{ color: "var(--ink)" }}
                  >
                    <Icon name="check" size={16} />
                  </span>
                  <span>{check}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </Section>
  );
}
