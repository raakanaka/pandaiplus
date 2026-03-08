import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { MarketingLayout, Section, SectionHeader } from "@/components/marketing";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { LightningIcon } from "@phosphor-icons/react/dist/csr/Lightning";
import { TranslateIcon } from "@phosphor-icons/react/dist/csr/Translate";
import { ShieldCheckIcon } from "@phosphor-icons/react/dist/csr/ShieldCheck";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { PaletteIcon } from "@phosphor-icons/react/dist/csr/Palette";
import { ChartLineUpIcon } from "@phosphor-icons/react/dist/csr/ChartLineUp";
import { ShuffleIcon } from "@phosphor-icons/react/dist/csr/Shuffle";
import { DownloadIcon } from "@phosphor-icons/react/dist/csr/Download";
import { GlobeIcon } from "@phosphor-icons/react/dist/csr/Globe";
import { LockIcon } from "@phosphor-icons/react/dist/csr/Lock";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { BroadcastIcon } from "@phosphor-icons/react/dist/csr/Broadcast";
import { PulseIcon } from "@phosphor-icons/react/dist/csr/Pulse";
import { GridNineIcon } from "@phosphor-icons/react/dist/csr/GridNine";
import { ListBulletsIcon } from "@phosphor-icons/react/dist/csr/ListBullets";
import { cn } from "@/lib/utils";
import {
  DemoMonitoringOverview,
  DemoResultsOverview,
  DemoQuestionProgressGrid,
  DemoAIGeneration,
  DemoTranslation,
  DemoAntiCheating,
  DemoTeamCollab,
  DemoScheduling,
  DemoActivityLog,
} from "@/components/pages/landing-page-demos";

export const Route = createFileRoute("/features")({
  component: FeaturesPage,
  head: () => ({
    meta: [
      {
        title: "Fitur - Platform Ujian Evaly",
      },
      {
        name: "description",
        content:
          "Pemantauan ujian real-time, hasil instan, pengawasan langsung, dan pembuatan soal berbasis AI. Semua yang Anda butuhkan untuk penilaian modern.",
      },
    ],
  }),
});

// Real-time features - the core differentiator
const realtimeFeatures: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  benefits: string[];
  demoComponent?: "monitoring" | "results" | "questionGrid" | "antiCheating" | "activityLog";
}[] = [
    {
      icon: BroadcastIcon,
      title: "Dasbor Pemantauan Langsung",
      description:
        "Pantau peserta yang mengikuti ujian secara real-time. Lihat siapa yang online, progres mereka, waktu tersisa, dan status aktivitas saat terjadi.",
      benefits: [
        "Lihat semua peserta aktif seketika",
        "Lacak progres per bagian",
        "Pantau waktu yang telah berlalu per orang",
        "Filter berdasarkan status: Sedang Berlangsung / Selesai",
      ],
      demoComponent: "monitoring",
    },
    {
      icon: PulseIcon,
      title: "Penilaian Otomatis Instan",
      description:
        "Hasil muncul begitu seseorang menyerahkan ujian. Tanpa menunggu, tanpa penundaan penilaian manual. Skor langsung terisi di dasbor Anda.",
      benefits: [
        "Penghitungan skor otomatis",
        "Papan peringkat langsung",
        "Analitik real-time yang selalu diperbarui",
        "Ekspor hasil ke CSV kapan saja",
      ],
      demoComponent: "results",
    },
    {
      icon: GridNineIcon,
      title: "Grid Progres Soal",
      description:
        "Grid bergaya GitHub yang menunjukkan jawaban setiap peserta. Lihat soal yang benar, salah, dan belum dijawab secara sekilas.",
      benefits: [
        "Status jawaban berkode warna",
        "Urutkan berdasarkan performa atau progres",
        "Dukungan multi-bagian",
        "Identifikasi peserta yang kesulitan",
      ],
      demoComponent: "questionGrid",
    },
    {
      icon: ListBulletsIcon,
      title: "Log Aktivitas Real-time",
      description:
        "Lacak setiap tindakan saat terjadi. Lihat kapan peserta bergabung, menyelesaikan bagian, menyerahkan ujian, dan pantau tindakan penyelenggara seperti menjeda atau memperpanjang waktu.",
      benefits: [
        "Pelacakan kejadian langsung",
        "Cari berdasarkan nama peserta",
        "Filter berdasarkan jenis kejadian",
        "Lacak tindakan penyelenggara",
      ],
      demoComponent: "activityLog",
    },
    {
      icon: ShieldCheckIcon,
      title: "Langkah Anti-Kecurangan",
      description:
        "Jaga keamanan ujian Anda dengan pengacakan, batas waktu, dan kontrol akses. Beberapa lapisan perlindungan sudah terpasang.",
      benefits: [
        "Acak soal & jawaban",
        "Batas waktu per bagian",
        "Perlindungan kata sandi",
        "Peringatan navigasi saat keluar",
      ],
      demoComponent: "antiCheating",
    },
  ];

const mainFeatures: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  benefits: string[];
  demoComponent?: "ai" | "translation" | "analytics" | "team" | "scheduling";
}[] = [
    {
      icon: LightningIcon,
      title: "Pembuatan Soal dengan AI",
      description:
        "Buat soal berkualitas tinggi secara instan dengan AI. Buat soal pilihan ganda, benar/salah, jawaban singkat, dan esai dalam hitungan detik.",
      benefits: [
        "Buat soal dari topik apa pun",
        "Buat variasi soal secara otomatis",
        "Perbaiki dan tingkatkan soal yang ada",
        "Dukungan berbagai jenis soal",
      ],
      demoComponent: "ai",
    },
    {
      icon: TranslateIcon,
      title: "Dukungan Multi-Bahasa",
      description:
        "Terjemahkan ujian Anda ke bahasa apa pun dengan terjemahan berbasis AI. Jangkau audiens global tanpa kerja terjemahan manual.",
      benefits: [
        "Terjemahkan seluruh ujian dengan satu klik",
        "Dukungan 50+ bahasa",
        "Pertahankan format dan struktur",
        "Edit terjemahan sesuai kebutuhan",
      ],
      demoComponent: "translation",
    },
    {
      icon: UsersIcon,
      title: "Kolaborasi Tim",
      description:
        "Bekerja bersama tim Anda. Bagikan bank soal, kolaborasikan ujian, dan kelola izin di seluruh organisasi.",
      benefits: [
        "Undang anggota tim",
        "Izin berbasis peran",
        "Perpustakaan soal bersama",
        "Log aktivitas",
      ],
      demoComponent: "team",
    },
    {
      icon: ClockIcon,
      title: "Penjadwalan Fleksibel",
      description:
        "Jadwalkan ujian lebih awal dengan aktivasi dan nonaktivasi otomatis. Tetapkan jendela ketersediaan untuk peserta.",
      benefits: [
        "Jadwalkan waktu mulai dan selesai",
        "Publikasikan hasil secara otomatis",
        "Dukungan zona waktu",
        "Jadwal ujian berulang",
      ],
      demoComponent: "scheduling",
    },
  ];

const additionalFeatures = [
  {
    icon: PaletteIcon,
    title: "Branding Kustom",
    description: "Tambahkan logo dan sesuaikan warna agar sesuai dengan identitas merek Anda.",
  },
  {
    icon: ChartLineUpIcon,
    title: "Laporan Terperinci",
    description: "Buat laporan komprehensif dengan skor dan analitik peserta.",
  },
  {
    icon: ShuffleIcon,
    title: "Bank Soal",
    description: "Bangun perpustakaan soal yang dapat digunakan kembali dan acak pilihannya.",
  },
  {
    icon: DownloadIcon,
    title: "Opsi Ekspor",
    description: "Ekspor hasil ke CSV, PDF, atau integrasikan dengan alat Anda melalui API.",
  },
  {
    icon: GlobeIcon,
    title: "Tautan Berbagi",
    description: "Buat tautan ujian unik untuk distribusi mudah ke peserta.",
  },
  {
    icon: LockIcon,
    title: "Kontrol Akses",
    description: "Perlindungan kata sandi, verifikasi email, dan batas jumlah peserta.",
  },
];

// Feature card with demo component
interface FeatureCardProps {
  feature: {
    icon: React.ComponentType<{ className?: string }>;
    title: string;
    description: string;
    benefits: string[];
    demoComponent?: "monitoring" | "results" | "questionGrid" | "antiCheating" | "activityLog";
  };
  reversed?: boolean;
}

function FeatureCard({ feature, reversed = false }: FeatureCardProps) {
  const renderDemo = () => {
    switch (feature.demoComponent) {
      case "monitoring":
        return <DemoMonitoringOverview />;
      case "results":
        return <DemoResultsOverview />;
      case "questionGrid":
        return <DemoQuestionProgressGrid />;
      case "antiCheating":
        return <DemoAntiCheating />;
      case "activityLog":
        return <DemoActivityLog />;
      default:
        return (
          <div className="aspect-video bg-muted/50 rounded-lg border flex items-center justify-center">
            <feature.icon className="h-16 w-16 text-muted-foreground/30" />
          </div>
        );
    }
  };

  return (
    <div
      className={cn(
        "group grid gap-6 p-6 rounded-xl border border-border bg-card hover:border-primary/30 hover:shadow-lg transition-all duration-300",
        "md:grid-cols-2 md:gap-8 md:p-8"
      )}
    >
      {/* Content */}
      <div className={cn("flex flex-col justify-center", reversed && "md:order-2")}>
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 group-hover:bg-primary/15 transition-colors">
            <feature.icon className="h-5 w-5 text-primary" />
          </div>
          <h3 className="font-semibold text-xl">{feature.title}</h3>
        </div>
        <p className="text-muted-foreground mb-6 leading-relaxed">
          {feature.description}
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
          {feature.benefits.map((benefit) => (
            <li key={benefit} className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircleIcon className="h-4 w-4 text-primary shrink-0" />
              {benefit}
            </li>
          ))}
        </ul>
      </div>

      {/* Demo */}
      <div className={cn("rounded-lg overflow-hidden", reversed && "md:order-1")}>
        {renderDemo()}
      </div>
    </div>
  );
}

function FeaturesPage() {
  return (
    <MarketingLayout>
      {/* Hero */}
      <Section className="pt-24 md:pt-16 pb-8">
        <div className="max-w-3xl">
          <div className="inline-block border px-3 py-1 text-xs text-muted-foreground mb-4 md:mb-6">
            FITUR
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-4 md:mb-6">
            Semua yang Anda butuhkan untuk
            <br />
            <span className="text-muted-foreground">membuat penilaian yang lebih baik</span>
          </h1>

          <p className="text-base md:text-lg text-muted-foreground mb-6 md:mb-8 max-w-2xl">
            Pemantauan real-time, hasil instan, soal bertenaga AI, dan
            semua alat yang Anda butuhkan untuk menilai dengan percaya diri.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link to="/app">
              <Button size="lg">
                Mulai Gratis
                <ArrowRightIcon className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link to="/pricing">
              <Button variant="outline" size="lg">
                Lihat Harga
              </Button>
            </Link>
          </div>
        </div>
      </Section>

      {/* Real-time Features - Hero Section */}
      <Section bordered>
        <SectionHeader
          title="Dibangun untuk pemantauan langsung"
          description="Tidak perlu refresh lagi. Tidak perlu menunggu lagi. Semua diperbarui secara instan."
        />

        <div className="space-y-6">
          {realtimeFeatures.map((feature, index) => (
            <FeatureCard key={feature.title} feature={feature} reversed={index % 2 === 1} />
          ))}
        </div>
      </Section>

      {/* Main Features */}
      <Section bordered>
        <SectionHeader
          title="Fitur Utama"
          description="Alat-alat penting yang mendukung penilaian Anda"
        />

        <div className="space-y-16">
          {mainFeatures.map((feature, index) => {
            const renderDemo = () => {
              switch (feature.demoComponent) {
                case "ai":
                  return <DemoAIGeneration />;
                case "translation":
                  return <DemoTranslation />;
                case "team":
                  return <DemoTeamCollab />;
                case "scheduling":
                  return <DemoScheduling />;
                default:
                  return (
                    <div className="aspect-video bg-muted/50 rounded-lg border flex items-center justify-center">
                      <feature.icon className="h-16 w-16 text-muted-foreground/30" />
                    </div>
                  );
              }
            };

            return (
              <div
                key={feature.title}
                className={`flex flex-col ${index % 2 === 1 ? "md:flex-row-reverse" : "md:flex-row"} gap-8 md:gap-12 items-start`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <feature.icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold">{feature.title}</h3>
                  </div>
                  <p className="text-muted-foreground mb-6">
                    {feature.description}
                  </p>
                  <ul className="space-y-2">
                    {feature.benefits.map((benefit) => (
                      <li key={benefit} className="flex items-center gap-2 text-sm">
                        <CheckCircleIcon className="h-4 w-4 text-primary shrink-0" />
                        {benefit}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex-1 w-full">
                  {renderDemo()}
                </div>
              </div>
            );
          })}
        </div>
      </Section>

      {/* Additional Features Grid */}
      <Section bordered variant="muted">
        <SectionHeader
          title="Dan masih banyak lagi..."
          description="Fitur tambahan untuk meningkatkan pengalaman pengujian Anda"
          align="center"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {additionalFeatures.map((feature) => (
            <div
              key={feature.title}
              className="p-5 md:p-6 bg-background border rounded-lg"
            >
              <feature.icon className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </Section>

      {/* CTA */}
      <Section bordered>
        <div className="relative rounded-2xl border border-border p-6 sm:p-12 md:p-16 overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:24px_24px]" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

          <div className="relative text-center max-w-2xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              Siap untuk memulai?
            </h2>
            <p className="opacity-90 mb-8">
              Buat ujian pertama Anda dalam hitungan menit. Tanpa kartu kredit.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/app">
                <Button size="lg" variant={"outline-solid"}>
                  Mulai Gratis
                  <ArrowRightIcon className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/solutions">
                <Button variant="secondary" size="lg" >
                  Jelajahi Solusi
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </Section>
    </MarketingLayout>
  );
}
