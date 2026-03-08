import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { TagIcon } from "@phosphor-icons/react/dist/csr/Tag";
import { MarketingLayout } from "@/components/marketing";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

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

import { getSeoMeta } from "@/lib/seo";

export const Route = createFileRoute("/pricing")({
  component: PricingPage,
  head: () => getSeoMeta({
    title: "Harga - Evaly",
    description: "Harga sederhana dan transparan. Mulai gratis dan tingkatkan seiring pertumbuhan Anda.",
    path: "/pricing",
  }),
});

const plans = [
  {
    name: "Gratis",
    description: "Sempurna untuk memulai",
    monthlyPrice: 0,
    yearlyPrice: 0,
    features: [
      "Semua jenis soal tersedia",
      "10 pembuatan soal AI/bulan",
      "25 hasil ujian/bulan",
      "3 ujian aktif",
      "10 peserta bersamaan",
      "1 anggota tim",
      "Batas unggah file 10MB",
    ],
    cta: "Mulai Sekarang",
    popular: false,
  },
  {
    name: "Pro",
    description: "Untuk tim yang berkembang dan pendidik",
    monthlyPrice: 39,
    yearlyPrice: 390,
    features: [
      "Semua jenis soal tersedia",
      "250 pembuatan soal AI/bulan",
      "500 hasil ujian/bulan",
      "20 ujian aktif",
      "200 peserta bersamaan",
      "5 anggota tim",
      "Batas unggah file 50MB",
      "Analisis & wawasan AI",
    ],
    cta: "Mulai Sekarang",
    popular: true,
  },
  {
    name: "Max",
    description: "Untuk organisasi besar",
    monthlyPrice: 129,
    yearlyPrice: 1290,
    features: [
      "Semua jenis soal tersedia",
      "1.000 pembuatan soal AI/bulan",
      "2.000 hasil ujian/bulan",
      "100 ujian aktif",
      "1.000 peserta bersamaan",
      "25 anggota tim",
      "Batas unggah file 100MB",
      "Fitur AI lanjutan",
    ],
    cta: "Mulai Sekarang",
    popular: false,
  },
  {
    name: "Enterprise",
    description: "Solusi kustom untuk kebutuhan Anda",
    monthlyPrice: null,
    yearlyPrice: null,
    features: [
      "Semua jenis soal tersedia",
      "Pembuatan AI tak terbatas",
      "Hasil ujian tak terbatas",
      "Ujian aktif tak terbatas",
      "Peserta tak terbatas",
      "Anggota tim tak terbatas",
      "Batas unggah file kustom",
      "SLA & dukungan khusus",
    ],
    cta: "Hubungi Penjualan",
    popular: false,
  },
];

function PricingPage() {
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "yearly">("monthly");

  return (
    <MarketingLayout>
      {/* Hero */}
      <section className="pt-8 md:pt-24 pb-6 bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <motion.div
            className="text-center max-w-2xl mx-auto"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            <motion.div
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4"
            >
              Harga
            </motion.div>

            <motion.h1
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="text-2xl sm:text-3xl md:text-4xl font-medium tracking-tight mb-4"
            >
              Harga sederhana dan transparan
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="text-sm text-muted-foreground mb-8"
            >
              Mulai gratis dan tingkatkan seiring pertumbuhan Anda. Tanpa biaya tersembunyi.
            </motion.p>

            {/* Billing Toggle */}
            <motion.div
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-1 p-1 rounded-full bg-muted border "
            >
              <button
                onClick={() => setBillingPeriod("monthly")}
                className={cn(
                  "px-4 py-2 text-xs font-medium rounded-full transition-colors",
                  billingPeriod === "monthly"
                    ? "bg-background border "
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Bulanan
              </button>
              <button
                onClick={() => setBillingPeriod("yearly")}
                className={cn(
                  "px-4 py-2 text-xs font-medium rounded-full transition-colors",
                  billingPeriod === "yearly"
                    ? "bg-background border "
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Tahunan
                <span className="ml-1.5 text-xs text-primary">Hemat 17%</span>
              </button>
            </motion.div>

            {/* Promo Code Box */}
            <motion.div
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="mt-6"
            >
              <button
                onClick={() => {
                  navigator.clipboard.writeText("EVALY35");
                  toast.success("Kode promo disalin!");
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-dashed border-primary/50 bg-primary/5 hover:bg-primary/10 transition-colors"
              >
                <TagIcon className="size-4 text-primary" weight="fill" />
                <span className="text-sm">
                  Gunakan kode <span className="font-semibold text-primary">EVALY35</span> untuk diskon 35% bulan pertama
                </span>
              </button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="pt-6 pb-12 md:pb-16 bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl">
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            {plans.map((plan) => {
              const price = billingPeriod === "monthly" ? plan.monthlyPrice : plan.yearlyPrice;
              const isCustomPricing = price === null;
              const monthlyEquivalent = billingPeriod === "yearly" && plan.yearlyPrice && plan.yearlyPrice > 0
                ? Math.round(plan.yearlyPrice / 12)
                : null;

              return (
                <motion.div
                  key={plan.name}
                  variants={fadeInUp}
                  transition={{ duration: 0.4 }}
                  className={cn(
                    "relative rounded-2xl border p-6 flex flex-col",
                    plan.popular
                      ? "border-primary bg-card"
                      : " bg-card"
                  )}
                >
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="bg-primary text-primary-foreground text-xs font-medium px-3 py-1 rounded-full">
                        Paling Populer
                      </span>
                    </div>
                  )}

                  <div className="mb-5">
                    <h2 className="text-base font-medium mb-1">{plan.name}</h2>
                    <p className="text-xs text-muted-foreground">{plan.description}</p>
                  </div>

                  <div className="mb-5">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-semibold">
                        {isCustomPricing ? "Kustom" : `$${price}`}
                      </span>
                      {!isCustomPricing && price !== null && price > 0 && (
                        <span className="text-sm text-muted-foreground">
                          /{billingPeriod === "monthly" ? "bln" : "thn"}
                        </span>
                      )}
                    </div>
                    {monthlyEquivalent && (
                      <p className="text-xs text-muted-foreground mt-1">
                        ${monthlyEquivalent}/bln ditagih tahunan
                      </p>
                    )}
                    {isCustomPricing && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Disesuaikan dengan organisasi Anda
                      </p>
                    )}
                  </div>

                  <div className="space-y-2.5 flex-1">
                    {plan.features.map((feature) => (
                      <div key={feature} className="flex items-start gap-2">
                        <CheckCircleIcon className="h-4 w-4 text-primary mt-0.5 shrink-0" weight="fill" />
                        <span className="text-xs text-muted-foreground">{feature}</span>
                      </div>
                    ))}
                  </div>

                  <Link to={isCustomPricing ? "/contact" : "/app"} className="block mt-6">
                    <Button
                      className={cn(
                        "w-full rounded-full",
                        plan.popular && "bg-primary"
                      )}
                      variant={plan.popular ? "default" : "outline"}
                    >
                      {plan.cta}
                      <ArrowRightIcon />
                    </Button>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="text-center mb-10"
            >
              <h2 className="text-lg font-medium mb-2">Pertanyaan yang Sering Diajukan</h2>
              <p className="text-sm text-muted-foreground">Pertanyaan umum seputar harga</p>
            </motion.div>

            <motion.div
              className="space-y-3"
              variants={staggerContainer}
            >
              <motion.div
                variants={fadeInUp}
                transition={{ duration: 0.4 }}
                className="rounded-2xl border  bg-card p-5"
              >
                <h3 className="text-sm font-medium mb-2">Bisakah saya mencoba sebelum membeli?</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Tentu! Mulai dengan paket gratis untuk menjelajahi semua fitur. Tingkatkan saat Anda membutuhkan lebih.
                </p>
              </motion.div>

              <motion.div
                variants={fadeInUp}
                transition={{ duration: 0.4 }}
                className="rounded-2xl border  bg-card p-5"
              >
                <h3 className="text-sm font-medium mb-2">Apa yang terjadi saat kuota saya habis?</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Anda akan mendapat notifikasi. Tingkatkan kapan saja, atau tunggu hingga bulan depan saat kuota direset.
                </p>
              </motion.div>

              <motion.div
                variants={fadeInUp}
                transition={{ duration: 0.4 }}
                className="rounded-2xl border  bg-card p-5"
              >
                <h3 className="text-sm font-medium mb-2">Bagaimana cara pembayaran bekerja?</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Pembayaran diproses melalui{" "}
                  <a href="https://polar.sh" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    Polar
                  </a>
                  . Mereka menangani tagihan, faktur, dan pengembalian dana.
                </p>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-20 bg-background border-t ">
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
              Buat ujian pertama Anda dalam hitungan menit. Tanpa kartu kredit.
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
    </MarketingLayout>
  );
}
