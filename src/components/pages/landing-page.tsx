import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { api } from "@convex/_generated/api";
import { useMutation } from "convex/react";
import { EnvelopeIcon } from "@phosphor-icons/react/dist/csr/Envelope";
import { SparkleIcon } from "@phosphor-icons/react/dist/csr/Sparkle";
import { useState } from "react";
import { toast } from "sonner";

export default function LandingPage() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const joinWaitlist = useMutation(api.whistlist.newWhistlist);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !email.includes("@")) {
      toast.error("Masukkan alamat email yang valid");
      return;
    }

    setIsSubmitting(true);
    try {
      const success = await joinWaitlist({ email });

      if (success) {
        toast.success("Kamu sudah terdaftar! Kami akan segera menghubungi kamu.");
        setEmail("");
      } else {
        toast.info("Kamu sudah terdaftar di daftar tunggu kami!");
      }
    } catch (error) {
      toast.error("Terjadi kesalahan. Silakan coba lagi.");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-grid-pattern-diagonal opacity-[0.02]" />

      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary/3 rounded-full blur-3xl" />
      </div>

      {/* Main content */}
      <div className="relative z-10 max-w-2xl mx-auto px-6 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border bg-card/50 backdrop-blur-sm mb-8">
          <SparkleIcon className="size-4 text-primary" />
          <span className="text-sm font-medium">Sesuatu yang luar biasa sedang dibangun</span>
        </div>

        {/* Heading */}
        <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
          Segera Hadir
        </h1>

        <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-xl mx-auto">
          Kami sedang membangun sesuatu yang istimewa. Daftar ke waitlist untuk menjadi yang pertama tahu saat kami meluncur.
        </p>

        {/* Waitlist form */}
        <form onSubmit={handleSubmit} className="max-w-md mx-auto">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <EnvelopeIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-muted-foreground pointer-events-none" />
              <Input
                type="email"
                placeholder="Masukkan email kamu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 h-12"
                disabled={isSubmitting}
              />
            </div>
            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="h-12 px-8"
            >
              {isSubmitting ? "Mendaftarkan..." : "Daftar Sekarang"}
            </Button>
          </div>
        </form>

        {/* Additional info */}
        <p className="text-sm text-muted-foreground mt-6">
          Tanpa spam, bisa berhenti kapan saja.
        </p>
      </div>
    </div>
  );
}
