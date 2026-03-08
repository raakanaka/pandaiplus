import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { MarketingLayout } from "@/components/marketing";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { HeartIcon } from "@phosphor-icons/react/dist/csr/Heart";
import { LightbulbIcon } from "@phosphor-icons/react/dist/csr/Lightbulb";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { ShieldCheckIcon } from "@phosphor-icons/react/dist/csr/ShieldCheck";
import { RocketIcon } from "@phosphor-icons/react/dist/csr/Rocket";
import { HandshakeIcon } from "@phosphor-icons/react/dist/csr/Handshake";
import { TargetIcon } from "@phosphor-icons/react/dist/csr/Target";

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};

import { getSeoMeta } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  component: AboutPage,
  head: () => getSeoMeta({
    title: "Tentang Kami - Platform Ujian Evaly",
    description: "Pelajari tentang Evaly - misi kami untuk membuat penilaian online yang mudah diakses, andal, dan mudah digunakan.",
    path: "/about",
  }),
});

const values = [
  {
    icon: HeartIcon,
    title: "Pengguna di Atas Segalanya",
    description:
      "Setiap fitur yang kami bangun dimulai dari memahami kebutuhan pendidik, pelatih, dan peserta didik.",
  },
  {
    icon: LightbulbIcon,
    title: "Kesederhanaan",
    description:
      "Canggih bukan berarti rumit. Kami percaya perangkat lunak yang baik haruslah intuitif dan mudah digunakan.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Privasi & Keamanan",
    description:
      "Data Anda milik Anda. Kami berkomitmen melindungi privasi dan menjaga keamanan data Anda.",
  },
  {
    icon: UsersIcon,
    title: "Kesuksesan Pelanggan",
    description:
      "Kesuksesan Anda adalah kesuksesan kami. Kami berdedikasi membantu Anda mencapai tujuan penilaian.",
  },
  {
    icon: RocketIcon,
    title: "Peningkatan Berkelanjutan",
    description:
      "Kami selalu belajar dan berkembang. Masukan dari pelanggan kami mendorong peta jalan kami.",
  },
  {
    icon: HandshakeIcon,
    title: "Aksesibilitas",
    description:
      "Alat pendidikan berkualitas seharusnya dapat diakses semua orang, terlepas dari anggaran atau lokasi.",
  },
];

function AboutPage() {
  return (
    <MarketingLayout>
      {/* Hero */}
      <section className="pt-24 md:pt-40 pb-12 md:pb-16 bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <motion.div
            className="max-w-2xl"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            <motion.div
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4"
            >
              Tentang Kami
            </motion.div>

            <motion.h1
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="text-2xl sm:text-3xl md:text-4xl font-medium tracking-tight mb-4"
            >
              Membuat penilaian <br />
              <span className="text-primary">yang dapat diakses semua orang</span>
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="text-sm text-muted-foreground leading-relaxed"
            >
              Evaly adalah platform pengujian modern yang dibangun untuk membantu pendidik,
              bisnis, dan organisasi membuat, menyampaikan, dan menganalisis
              penilaian dengan mudah.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <motion.div
            className="grid md:grid-cols-2 gap-10 items-center"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} transition={{ duration: 0.4 }}>
              <h2 className="text-lg font-medium mb-4">Misi Kami</h2>
              <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
                <p>
                  Kami percaya bahwa alat penilaian berkualitas tidak seharusnya terkunci di balik
                  perangkat lunak enterprise yang mahal atau memerlukan tim IT untuk
                  menyiapkannya. Misi kami adalah mendemokratisasi pengujian online dengan membangun
                  alat yang canggih namun ramah pengguna, yang dapat diakses oleh semua orang.
                </p>
                <p>
                  Baik Anda seorang guru yang membuat kuis untuk siswa, manajer HR yang
                  menyaring kandidat, atau pusat pelatihan yang mensertifikasi
                  profesional - Anda berhak mendapatkan alat yang canggih namun sederhana untuk digunakan.
                </p>
                <p>
                  Itulah mengapa kami membangun Evaly dengan fokus pada kesederhanaan,
                  keandalan, dan keterjangkauan. Tanpa pengaturan yang rumit, tanpa biaya tersembunyi,
                  hanya perangkat lunak hebat yang membantu Anda membuat penilaian lebih baik.
                </p>
              </div>
            </motion.div>
            <motion.div
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="aspect-square bg-card rounded-2xl border  flex items-center justify-center"
            >
              <TargetIcon className="h-20 w-20 text-muted-foreground/20" weight="fill" />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 md:py-20 bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} transition={{ duration: 0.4 }} className="text-center mb-10">
              <h2 className="text-lg font-medium mb-2">Nilai-Nilai Kami</h2>
              <p className="text-sm text-muted-foreground">Prinsip yang memandu semua yang kami lakukan</p>
            </motion.div>

            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
              variants={staggerContainer}
            >
              {values.map((value) => (
                <motion.div
                  key={value.title}
                  variants={fadeInUp}
                  transition={{ duration: 0.4 }}
                  className="p-5 rounded-2xl border  bg-card"
                >
                  <value.icon className="h-5 w-5 text-primary mb-3" weight="fill" />
                  <h3 className="text-sm font-medium mb-2">{value.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{value.description}</p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Why Evaly */}
      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <motion.div
            className="text-center max-w-2xl mx-auto"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.h2 variants={fadeInUp} transition={{ duration: 0.4 }} className="text-lg font-medium mb-4">
              Mengapa Evaly?
            </motion.h2>
            <motion.p variants={fadeInUp} transition={{ duration: 0.4 }} className="text-sm text-muted-foreground mb-4 leading-relaxed">
              Kami membangun Evaly karena kami merasakan sendiri frustrasi menggunakan
              alat yang ada. Antarmuka yang terlalu kompleks, harga yang mahal, dan
              pengalaman pengguna yang buruk sudah menjadi hal yang biasa. Kami tahu harus ada cara yang lebih baik.
            </motion.p>
            <motion.p variants={fadeInUp} transition={{ duration: 0.4 }} className="text-sm text-muted-foreground mb-8 leading-relaxed">
              Hari ini, Evaly mendukung penilaian untuk pendidik, bisnis, dan
              organisasi di seluruh dunia. Kami bangga membantu pelanggan kami
              menghemat waktu, mendapatkan wawasan, dan membuat keputusan yang lebih baik melalui
              penilaian yang lebih baik.
            </motion.p>
            <motion.div variants={fadeInUp} transition={{ duration: 0.4 }} className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link to="/pricing">
                <Button className="rounded-full">
                  Lihat Harga
                  <ArrowRightIcon />
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="outline" className="rounded-full">
                  Hubungi Kami
                </Button>
              </Link>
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
              Hubungi Kami
            </h2>
            <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
              Punya pertanyaan, masukan, atau kemitraan? Kami senang mendengar dari Anda.
            </p>

            <Link to="/contact">
              <Button className="rounded-full">
                Kontak
                <ArrowRightIcon />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </MarketingLayout>
  );
}
