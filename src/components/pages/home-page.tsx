import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { MarketingLayout } from "@/components/marketing";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { PlayIcon } from "@phosphor-icons/react/dist/csr/Play";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { LightningIcon } from "@phosphor-icons/react/dist/csr/Lightning";
import { ShieldCheckIcon } from "@phosphor-icons/react/dist/csr/ShieldCheck";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { ChartLineIcon } from "@phosphor-icons/react/dist/csr/ChartLine";
import { DemoMonitoringOverview, DemoResultsOverview } from "./landing-page-demos";
import { getSoftwareJsonLd } from "@/lib/seo";

// Reusable animation variants
const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HomePagePreview } from "./home-page-preview";
import { Testimonials } from "@/components/shared/testimonials";

export function HomePage() {
  const softwareJsonLd = getSoftwareJsonLd();

  return (
    <MarketingLayout>
      {/* JSON-LD Structured Data for SoftwareApplication */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: softwareJsonLd }}
      />

      {/* Hero Section */}
      <section className="relative pt-8 pb-12 md:pt-28 md:pb-16 overflow-hidden bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-12">
            <div className="mb-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <UsersIcon className="h-4 w-4 text-primary" weight="fill" />
              <span>Dipercaya oleh <span className="font-medium text-foreground">160+ organisasi</span></span>
            </div>

            <h1 className="text-3xl sm:text-4xl tracking-tighter leading-tight sm:leading-12 font-medium md:text-balance mb-6">
              Buat, Jalankan, dan Nilai <br className="hidden sm:block" />
              Ujian Secara Real-Time
            </h1>

            <p className="w-full max-w-lg text-muted-foreground mb-8 leading-relaxed">
              Berhenti menunggu hasil. Lihat setiap jawaban saat itu juga.
              Buat ujian dengan AI, pantau secara langsung, dan dapatkan wawasan instan.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4">
              <Link to="/app">
                <Button size="lg" className="rounded-full">
                  Mulai Sekarang
                  <ArrowRightIcon />
                </Button>
              </Link>
              <Link to="/features">
                <Button variant="outline" size="lg" className="rounded-full">
                  <PlayIcon weight="fill" />
                  Lihat Cara Kerjanya
                </Button>
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <CheckCircleIcon className="h-3.5 w-3.5 text-primary shrink-0" weight="fill" />
                <span>Paket gratis tersedia</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircleIcon className="h-3.5 w-3.5 text-primary shrink-0" weight="fill" />
                <span>Tanpa kartu kredit</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircleIcon className="h-3.5 w-3.5 text-primary shrink-0" weight="fill" />
                <span>Siap dalam hitungan menit</span>
              </div>
            </div>
          </div>

          {/* Interactive Hero Preview */}
          <HomePagePreview />
        </div>
      </section>



      {/* Transform your workflow Section -> Real-time Features */}
      <section className="py-16 md:py-20 bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <div className="flex flex-col md:flex-row items-center gap-10 md:gap-16">
            <motion.div
              className="flex-1 space-y-5"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={staggerContainer}
            >
              <motion.div variants={fadeInUp} transition={{ duration: 0.4 }} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                Real-time
              </motion.div>
              <motion.h2 variants={fadeInUp} transition={{ duration: 0.4 }} className="text-2xl md:text-3xl font-medium tracking-tight">
                Semua terjadi <br />
                <span className="text-muted-foreground">secara langsung.</span>
              </motion.h2>
              <motion.p variants={fadeInUp} transition={{ duration: 0.4 }} className="text-sm text-muted-foreground leading-relaxed">
                Tidak perlu refresh halaman. Tidak perlu menunggu. Lihat segalanya saat terjadi,
                dari saat peserta bergabung hingga saat mereka menyerahkan jawaban.
              </motion.p>

              <motion.div variants={fadeInUp} transition={{ duration: 0.4 }} className="space-y-3">
                {[
                  "Dasbor Pemantauan Langsung",
                  "Penilaian Otomatis Instan",
                  "Pengawasan Real-time",
                  "Pelacakan Kehadiran"
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2">
                    <div className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center">
                      <CheckCircleIcon className="w-3 h-3 text-primary" weight="fill" />
                    </div>
                    <span className="text-foreground/80 text-sm">{item}</span>
                  </div>
                ))}
              </motion.div>

              <motion.div variants={fadeInUp} transition={{ duration: 0.4 }}>
                <Link to="/features">
                  <Button variant="outline" className="rounded-full mt-2">
                    Jelajahi Fitur
                    <ArrowRightIcon />
                  </Button>
                </Link>
              </motion.div>
            </motion.div>

            <div className="flex-1 w-full">
              <DemoMonitoringOverview />
            </div>
          </div>
        </div>
      </section>

      {/* Grid Section 1 -> Core Features */}
      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            {/* Large Card */}
            <motion.div variants={fadeInUp} transition={{ duration: 0.4 }} className="md:col-span-2 rounded-2xl border  bg-card p-6 md:p-8 relative overflow-hidden group">
              <div className="relative z-10">
                <h3 className="text-lg font-medium mb-3">Pembuatan Soal dengan AI</h3>
                <p className="text-muted-foreground text-sm max-w-sm mb-6">
                  Buat soal secara otomatis dengan AI. Pilihan ganda, esai, dan banyak lagi.
                  Hemat waktu dalam pembuatan ujian.
                </p>
                <Link to="/app/questions/create/import" className="flex items-center gap-2 text-primary font-medium cursor-pointer group-hover:gap-3 transition-all">
                  Coba Pembuatan AI <ArrowRightIcon />
                </Link>
              </div>
              <div className="absolute right-0 bottom-0 w-1/2 h-full bg-gradient-to-l from-primary/5 to-transparent" />
              <div className="absolute right-6 bottom-6 w-48 h-36 bg-background rounded-lg border border-border p-4 rotate-3 group-hover:rotate-0 transition-transform duration-500">
                <div className="flex items-end justify-between h-full gap-2">
                  <LightningIcon className="w-full h-full text-primary/20" />
                </div>
              </div>
            </motion.div>

            {/* Small Card 1 */}
            <motion.div variants={fadeInUp} transition={{ duration: 0.4 }} className="rounded-2xl border  bg-card p-5 flex flex-col justify-between group hover:border-primary/50 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 text-primary">
                <ShieldCheckIcon weight="fill" className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-medium mb-1">Anti-Kecurangan</h3>
                <p className="text-muted-foreground text-xs">
                  Pengacakan, batas waktu, dan pemantauan untuk menjaga integritas ujian.
                </p>
              </div>
            </motion.div>

            {/* Small Card 2 */}
            <motion.div variants={fadeInUp} transition={{ duration: 0.4 }} className="rounded-2xl border  bg-card p-5 flex flex-col justify-between group hover:border-primary/50 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 text-primary">
                <ClockIcon weight="fill" className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-medium mb-1">Penjadwalan Cerdas</h3>
                <p className="text-muted-foreground text-xs">
                  Jadwalkan ujian jauh hari sebelumnya. Publikasikan hasil secara otomatis.
                </p>
              </div>
            </motion.div>

            {/* Small Card 3 */}
            <motion.div variants={fadeInUp} transition={{ duration: 0.4 }} className="rounded-2xl border  bg-card p-5 flex flex-col justify-between group hover:border-primary/50 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 text-primary">
                <UsersIcon weight="fill" className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-medium mb-1">Kolaborasi Tim</h3>
                <p className="text-muted-foreground text-xs">
                  Bagikan bank soal dan kolaborasikan ujian bersama tim Anda.
                </p>
              </div>
            </motion.div>

            {/* Small Card 4 */}
            <motion.div variants={fadeInUp} transition={{ duration: 0.4 }} className="rounded-2xl border  bg-card p-5 flex flex-col justify-between group hover:border-primary/50 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 text-primary">
                <ChartLineIcon weight="fill" className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-medium mb-1">Hasil Instan</h3>
                <p className="text-muted-foreground text-xs">
                  Dapatkan penilaian otomatis dan analitik terperinci begitu ujian diserahkan.
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Analyze your data Section */}
      <section className="py-16 md:py-20 bg-background">
        <div className="container mx-auto px-4 md:px-6 text-center max-w-5xl">
          <motion.div
            className="max-w-2xl mx-auto mb-10"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} transition={{ duration: 0.4 }} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4">
              Analitik
            </motion.div>
            <motion.h2 variants={fadeInUp} transition={{ duration: 0.4 }} className="text-2xl md:text-3xl font-medium tracking-tight mb-4">
              Analitik Langsung <br />
              <span className="text-muted-foreground">Wawasan Instan.</span>
            </motion.h2>
            <motion.p variants={fadeInUp} transition={{ duration: 0.4 }} className="text-sm text-muted-foreground">
              Pantau tren saat respons masuk. Identifikasi pola dan wawasan dengan segera.
            </motion.p>
          </motion.div>

          <motion.div
            className="relative max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <DemoResultsOverview />
          </motion.div>
        </div>
      </section>

      {/* Use Cases / Who It's For */}
      <section className="py-16 md:py-20 bg-muted/20">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <motion.div
            className="max-w-2xl mx-auto text-center mb-10"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.h2 variants={fadeInUp} transition={{ duration: 0.4 }} className="text-2xl md:text-3xl font-medium tracking-tight mb-4">
              Dibuat untuk semua orang
            </motion.h2>
            <motion.p variants={fadeInUp} transition={{ duration: 0.4 }} className="text-sm text-muted-foreground">
              Baik Anda mengajar siswa atau melatih tim, Evaly beradaptasi dengan kebutuhan Anda.
            </motion.p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} transition={{ duration: 0.4 }}>
              <Link to="/solutions/$slug" params={{ slug: "educators" }} className="block p-5 rounded-2xl border bg-card hover:border-primary/50 transition-colors h-full group">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 text-primary">
                  <LightningIcon weight="fill" className="w-5 h-5" />
                </div>
                <h3 className="text-base font-medium mb-2 group-hover:text-primary transition-colors">Guru & Pendidik</h3>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  Buat penilaian yang menarik, pantau perkembangan siswa secara real-time, dan berikan umpan balik instan.
                </p>
              </Link>
            </motion.div>

            <motion.div variants={fadeInUp} transition={{ duration: 0.4 }}>
              <Link to="/solutions/$slug" params={{ slug: "recruitment" }} className="block p-5 rounded-2xl border bg-card hover:border-primary/50 transition-colors h-full group">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 text-primary">
                  <UsersIcon weight="fill" className="w-5 h-5" />
                </div>
                <h3 className="text-base font-medium mb-2 group-hover:text-primary transition-colors">HR & Rekrutmen</h3>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  Saring kandidat secara efisien dengan asesmen keterampilan dan buat keputusan rekrutmen berdasarkan data.
                </p>
              </Link>
            </motion.div>

            <motion.div variants={fadeInUp} transition={{ duration: 0.4 }}>
              <Link to="/solutions/$slug" params={{ slug: "training-centers" }} className="block p-5 rounded-2xl border bg-card hover:border-primary/50 transition-colors h-full group">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 text-primary">
                  <CheckCircleIcon weight="fill" className="w-5 h-5" />
                </div>
                <h3 className="text-base font-medium mb-2 group-hover:text-primary transition-colors">Program Pelatihan</h3>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  Evaluasi hasil belajar dan ukur retensi pengetahuan di seluruh organisasi Anda.
                </p>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <Testimonials />

      {/* FAQ Section */}
      <section className="py-16 md:py-20 bg-muted/20">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <div className="max-w-2xl mx-auto">
            <motion.h2
              className="text-2xl md:text-3xl font-medium tracking-tight mb-8 text-center"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.4 }}
            >
              Pertanyaan yang Sering Diajukan
            </motion.h2>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={staggerContainer}
            >
              <Accordion type="single" collapsible className="space-y-2">
                <motion.div variants={fadeInUp} transition={{ duration: 0.4 }}>
                  <AccordionItem value="item-1" className="rounded-xl border  bg-card px-5">
                    <AccordionTrigger className="text-sm font-medium hover:no-underline py-3">
                      Bagaimana cara kerja penilaian otomatis?
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground text-xs leading-relaxed pb-3">
                      Soal pilihan ganda dan benar/salah dinilai secara instan. Untuk soal esai, Anda dapat mengatur penilaian berbasis AI atau meninjau secara manual.
                    </AccordionContent>
                  </AccordionItem>
                </motion.div>

                <motion.div variants={fadeInUp} transition={{ duration: 0.4 }}>
                  <AccordionItem value="item-2" className="rounded-xl border  bg-card px-5">
                    <AccordionTrigger className="text-sm font-medium hover:no-underline py-3">
                      Bisakah saya meninjau dan menilai ulang jawaban?
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground text-xs leading-relaxed pb-3">
                      Ya. Anda bisa meninjau jawaban peserta mana saja, mengubah nilai, menambahkan umpan balik, dan menilai ulang kapan saja.
                    </AccordionContent>
                  </AccordionItem>
                </motion.div>

                <motion.div variants={fadeInUp} transition={{ duration: 0.4 }}>
                  <AccordionItem value="item-3" className="rounded-xl border  bg-card px-5">
                    <AccordionTrigger className="text-sm font-medium hover:no-underline py-3">
                      Bisakah saya mengintegrasikan dengan LMS?
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground text-xs leading-relaxed pb-3">
                      Kami sedang mengerjakan integrasi LMS. Saat ini, Anda bisa mengekspor hasil sebagai CSV atau PDF untuk impor yang mudah.
                    </AccordionContent>
                  </AccordionItem>
                </motion.div>

                <motion.div variants={fadeInUp} transition={{ duration: 0.4 }}>
                  <AccordionItem value="item-4" className="rounded-xl border  bg-card px-5">
                    <AccordionTrigger className="text-sm font-medium hover:no-underline py-3">
                      Apakah data saya aman?
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground text-xs leading-relaxed pb-3">
                      Ya. Semua data dienkripsi saat transit dan saat disimpan. Kami mengikuti praktik keamanan standar industri.
                    </AccordionContent>
                  </AccordionItem>
                </motion.div>

                <motion.div variants={fadeInUp} transition={{ duration: 0.4 }}>
                  <AccordionItem value="item-5" className="rounded-xl border  bg-card px-5">
                    <AccordionTrigger className="text-sm font-medium hover:no-underline py-3">
                      Apa yang terjadi setelah masa beta?
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground text-xs leading-relaxed pb-3">
                      Pengguna beta akan mendapatkan harga akses awal. Kami akan memberitahu Anda jauh sebelum ada perubahan harga.
                    </AccordionContent>
                  </AccordionItem>
                </motion.div>

                <motion.div variants={fadeInUp} transition={{ duration: 0.4 }}>
                  <AccordionItem value="item-6" className="rounded-xl border  bg-card px-5">
                    <AccordionTrigger className="text-sm font-medium hover:no-underline py-3">
                      Berapa banyak ujian yang bisa saya buat?
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground text-xs leading-relaxed pb-3">
                      Selama masa beta, tidak ada batasan jumlah ujian, soal, maupun peserta.
                    </AccordionContent>
                  </AccordionItem>
                </motion.div>
              </Accordion>
            </motion.div>
          </div>
        </div>
      </section>



      {/* Footer CTA */}
      <section className="py-16 md:py-20 bg-muted/30 border-t ">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <motion.div
            className="max-w-2xl mx-auto text-center bg-card rounded-2xl p-6 md:p-8 border  relative overflow-hidden"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/20 via-primary to-primary/20" />

            <h2 className="text-2xl md:text-3xl font-medium tracking-tight mb-4">
              Siap untuk memulai?
            </h2>
            <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
              Rasakan kekuatan penilaian real-time bersama Evaly.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link to="/app">
                <Button className="rounded-full">
                  Mulai Gratis
                  <ArrowRightIcon />
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="outline" className="rounded-full">
                  Hubungi Penjualan
                </Button>
              </Link>
            </div>

            <div className="mt-6 text-xs text-muted-foreground">
              Tanpa kartu kredit • Paket gratis tersedia
            </div>
          </motion.div>
        </div>
      </section>

    </MarketingLayout >
  );
}

export default HomePage;
