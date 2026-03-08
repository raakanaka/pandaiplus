import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { MarketingLayout } from "@/components/marketing";
import { EnvelopeIcon } from "@phosphor-icons/react/dist/csr/Envelope";
import { XLogoIcon } from "@phosphor-icons/react/dist/csr/XLogo";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { toast } from "sonner";
import { useAction } from "convex/react";
import { api } from "@convex/_generated/api";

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

export const Route = createFileRoute("/contact")({
  component: ContactPage,
  head: () => getSeoMeta({
    title: "Kontak - Platform Ujian Evaly",
    description: "Hubungi tim Evaly. Kami senang mendengar dari Anda.",
    path: "/contact",
  }),
});

const contactMethods = [
  {
    icon: EnvelopeIcon,
    title: "Email",
    description: "Untuk pertanyaan umum dan dukungan",
    value: "hello@evaly.io",
    href: "mailto:hello@evaly.io",
  },
  {
    icon: XLogoIcon,
    title: "X (Twitter)",
    description: "Ikuti kami untuk pembaruan terbaru",
    value: "@evalyio",
    href: "https://x.com/evalyio",
  },
];

function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const sendContactMessage = useAction(api.contact.sendContactMessage);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.message) {
      toast.error("Harap isi semua kolom yang wajib diisi");
      return;
    }

    setIsSubmitting(true);

    try {
      await sendContactMessage({
        name: formData.name,
        email: formData.email,
        subject: formData.subject || undefined,
        message: formData.message,
      });

      setIsSubmitting(false);
      setIsSubmitted(true);
      toast.success("Pesan terkirim! Kami akan segera menghubungi Anda.");
    } catch (error) {
      setIsSubmitting(false);
      console.error("Failed to send message:", error);
      toast.error("Gagal mengirim pesan. Silakan coba lagi.");
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <MarketingLayout>
      {/* Hero */}
      <section className="pt-24 md:pt-40 pb-8 md:pb-12 bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <motion.div
            className="text-center"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            <motion.div
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4"
            >
              Kontak
            </motion.div>

            <motion.h1
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="text-2xl sm:text-3xl md:text-4xl font-medium tracking-tight mb-4"
            >
              Hubungi kami
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="text-sm text-muted-foreground"
            >
              Punya pertanyaan, masukan, atau butuh bantuan? Kami senang mendengar dari Anda.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Contact Methods */}
      <section className="py-8 bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-3"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            {contactMethods.map((method) => (
              <motion.a
                key={method.title}
                variants={fadeInUp}
                transition={{ duration: 0.4 }}
                href={method.href}
                target={method.href.startsWith("http") ? "_blank" : undefined}
                rel={method.href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="p-5 rounded-2xl border  bg-card hover:border-primary/50 transition-colors text-center"
              >
                <method.icon className="h-5 w-5 mx-auto mb-3 text-primary" weight="fill" />
                <h3 className="text-sm font-medium mb-1">{method.title}</h3>
                <p className="text-xs text-muted-foreground mb-2">
                  {method.description}
                </p>
                <p className="text-xs text-primary font-medium">{method.value}</p>
              </motion.a>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Contact Form */}
      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6 max-w-xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
          >
            <div className="text-center mb-8">
              <h2 className="text-lg font-medium mb-2">Kirim pesan kepada kami</h2>
              <p className="text-sm text-muted-foreground">
                Isi formulir di bawah dan kami akan membalas sesegera mungkin.
              </p>
            </div>

            {isSubmitted ? (
              <div className="text-center py-12 rounded-2xl border  bg-card">
                <CheckCircleIcon className="h-12 w-12 mx-auto mb-4 text-primary" weight="fill" />
                <h3 className="text-base font-medium mb-2">Pesan Terkirim!</h3>
                <p className="text-sm text-muted-foreground mb-6">
                  Terima kasih telah menghubungi kami. Kami akan membalas dalam 24-48 jam.
                </p>
                <Button
                  variant="outline"
                  className="rounded-full"
                  onClick={() => {
                    setIsSubmitted(false);
                    setFormData({ name: "", email: "", subject: "", message: "" });
                  }}
                >
                  Kirim Pesan Lagi
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-xs">
                      Nama <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="name"
                      name="name"
                      placeholder="Nama Anda"
                      value={formData.name}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      required
                      className="rounded-lg"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-xs">
                      Email <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="anda@contoh.com"
                      value={formData.email}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      required
                      className="rounded-lg"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject" className="text-xs">Subjek</Label>
                  <Input
                    id="subject"
                    name="subject"
                    placeholder="Ini tentang apa?"
                    value={formData.subject}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className="rounded-lg"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message" className="text-xs">
                    Pesan <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="message"
                    name="message"
                    placeholder="Ceritakan lebih lanjut..."
                    rows={5}
                    value={formData.message}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    required
                    className="rounded-lg"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full rounded-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Mengirim..." : "Kirim Pesan"}
                </Button>
              </form>
            )}
          </motion.div>
        </div>
      </section>
    </MarketingLayout>
  );
}
