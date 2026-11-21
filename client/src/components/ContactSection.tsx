import React, { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { isValidEmail } from "../lib/utils";
import { useToast } from "../hooks/use-toast";
import { easeOutExpo } from "../lib/motion";

const EMAIL = "ganeshkantle@gmail.com";
const WHATSAPP = "8861435167";
const RECIPIENT = "Ganesh Kantle";

const reveal = (reduced: boolean, delay = 0) => ({
  initial: reduced ? false : { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.3 },
  transition: { duration: 0.8, delay, ease: easeOutExpo },
});

export default function ContactSection() {
  const reduced = !!useReducedMotion();
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const today = useMemo(
    () =>
      new Date().toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    []
  );

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const requireField = (value: string, title: string, description: string) => {
    if (value.trim()) return true;
    toast({ title, description, variant: "destructive" });
    return false;
  };

  const validateEmailForm = () => {
    if (!requireField(formData.name, "Name is required", "Please enter your name")) return false;
    if (!formData.email.trim() || !isValidEmail(formData.email)) {
      toast({
        title: "Valid email is required",
        description: "Please enter a valid email address",
        variant: "destructive",
      });
      return false;
    }
    return requireField(formData.message, "Message is required", "Please enter your message");
  };

  const validateWhatsAppForm = () =>
    requireField(formData.name, "Name is required", "Please enter your name") &&
    requireField(formData.message, "Message is required", "Please enter your message");

  const openChannel = (ready: boolean, open: () => void, success: string, failure: string) => {
    if (!ready) return;
    setIsSubmitting(true);
    try {
      open();
      toast({ title: success, description: "Your message has been prepared." });
    } catch {
      toast({ title: failure, description: "Please try again.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendEmail = () => {
    openChannel(
      validateEmailForm(),
      () => {
        const mailtoLink = `mailto:${EMAIL}?subject=Message from ${encodeURIComponent(formData.name)}&body=${encodeURIComponent(formData.message)}%0A%0AFrom: ${encodeURIComponent(formData.name)}%0AEmail: ${encodeURIComponent(formData.email)}`;
        window.open(mailtoLink);
      },
      "Email client opened",
      "Error sending email"
    );
  };

  const handleSendWhatsApp = () => {
    openChannel(
      validateWhatsAppForm(),
      () => {
        const whatsappText = `Hi, I'm ${formData.name}. ${formData.message}`;
        window.open(
          `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(whatsappText)}`,
          "_blank",
          "noopener,noreferrer"
        );
      },
      "WhatsApp opened",
      "Error opening WhatsApp"
    );
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  const signature = formData.name.trim() || "Your name";

  const headerField =
    "w-full min-w-0 bg-transparent py-3.5 text-[15px] text-foreground outline-none placeholder:text-muted-foreground/40 sm:text-base";

  return (
    <>
      <div className="bg-background py-10 sm:py-14">
        <div className="page-shell">
          <div className="flex items-center justify-center">
            <div className="h-px w-24 bg-gradient-to-r from-transparent via-border to-transparent sm:w-32" />
            <div className="mx-3 h-2 w-2 rounded-full bg-primary sm:mx-4" />
            <div className="h-px w-24 bg-gradient-to-r from-transparent via-border to-transparent sm:w-32" />
          </div>
        </div>
      </div>

      <section
        id="contact"
        className="section-y relative overflow-hidden cv-auto scroll-mt-[var(--nav-offset)] bg-background"
      >
        {/* Oversized watermark ampersand — the one quiet flourish */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-[6vw] top-1/2 hidden -translate-y-1/2 select-none font-serif text-[46vw] italic leading-none text-foreground/[0.025] lg:block"
        >
          &amp;
        </span>

        <div className="page-shell relative z-10">
          <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-20 xl:gap-28">
            {/* Left — invitation */}
            <div className="flex flex-col lg:py-6">
              <motion.p
                {...reveal(reduced)}
                className="mb-6 flex items-center gap-3 text-xs font-medium text-muted-foreground sm:text-sm"
              >
                <span className="h-px w-8 bg-foreground/40" />
                Get in touch
              </motion.p>

              <motion.h2
                {...reveal(reduced, 0.05)}
                className="text-[clamp(2.4rem,1.4rem+4vw,5.25rem)] font-semibold leading-[0.98] tracking-[-0.035em] text-foreground"
              >
                Let&apos;s build
                <br />
                something
                <br />
                <span className="font-serif text-[1.08em] font-normal italic tracking-[-0.01em] text-primary">
                  together.
                </span>
              </motion.h2>

              <motion.p
                {...reveal(reduced, 0.1)}
                className="mt-8 max-w-sm text-sm leading-relaxed text-muted-foreground sm:text-base"
              >
                Freelance, full-time, or a rough idea on a napkin. Write it the way you&apos;d
                say it — every note is read and answered by me, personally.
              </motion.p>

              <motion.dl
                {...reveal(reduced, 0.15)}
                className="mt-12 max-w-md divide-y divide-border border-y border-border text-sm lg:mt-auto lg:pt-0"
              >
                <div className="flex items-center justify-between gap-4 py-4">
                  <dt className="text-muted-foreground">Write</dt>
                  <dd className="flex min-w-0 items-center gap-3">
                    <a
                      href={`mailto:${EMAIL}`}
                      className="truncate text-foreground underline decoration-border underline-offset-[6px] transition-colors hover:decoration-foreground"
                    >
                      {EMAIL}
                    </a>
                    <button
                      type="button"
                      onClick={copyEmail}
                      className="shrink-0 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground"
                      aria-label="Copy email address"
                    >
                      {copied ? "copied" : "copy"}
                    </button>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-4">
                  <dt className="text-muted-foreground">Message</dt>
                  <dd>
                    <a
                      href={`https://wa.me/${WHATSAPP}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-foreground underline decoration-border underline-offset-[6px] transition-colors hover:decoration-foreground"
                    >
                      WhatsApp
                    </a>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-4">
                  <dt className="text-muted-foreground">Open to</dt>
                  <dd className="text-right text-foreground">Freelance · Full-time · Collaborations</dd>
                </div>
              </motion.dl>
            </div>

            {/* Right — the letter */}
            <motion.div {...reveal(reduced, 0.12)} className="relative">
              {/* Stacked-paper offset */}
              <div
                aria-hidden="true"
                className="absolute inset-0 translate-x-2 translate-y-2 rounded-[2px] border border-border bg-card/60 sm:translate-x-3 sm:translate-y-3"
              />

              <form
                className="relative rounded-[2px] border border-border bg-card shadow-[0_1px_0_hsl(var(--border)),0_30px_60px_-40px_hsl(var(--foreground)/0.25)]"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendEmail();
                }}
              >
                {/* Letterhead */}
                <div className="flex items-center justify-between gap-4 px-6 pb-5 pt-6 sm:px-10 sm:pt-8">
                  <span className="font-serif text-xl italic text-foreground sm:text-2xl">
                    Correspondence
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                    {today}
                  </span>
                </div>

                {/* Envelope fields */}
                <div className="mx-6 border-y border-foreground/70 sm:mx-10">
                  <div className="grid grid-cols-[5.5rem_1fr] items-center border-b border-border">
                    <span className="text-xs text-muted-foreground">To</span>
                    <span className="py-3.5 text-[15px] text-foreground sm:text-base">{RECIPIENT}</span>
                  </div>
                  <label className="grid grid-cols-[5.5rem_1fr] items-center border-b border-border transition-colors focus-within:border-foreground/50">
                    <span className="text-xs text-muted-foreground">From</span>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      autoComplete="name"
                      placeholder="Your name"
                      className={headerField}
                    />
                  </label>
                  <label className="grid grid-cols-[5.5rem_1fr] items-center transition-colors">
                    <span className="text-xs text-muted-foreground">Reply to</span>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      autoComplete="email"
                      placeholder="you@company.com"
                      className={headerField}
                    />
                  </label>
                </div>

                {/* Body */}
                <div className="px-6 pt-8 sm:px-10 sm:pt-10">
                  <p className="font-serif text-xl italic text-foreground sm:text-2xl">Dear Ganesh,</p>
                  <label htmlFor="contact-message" className="sr-only">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    rows={6}
                    placeholder="Tell me what you're working on, where it's stuck, and what a good outcome looks like…"
                    className="mt-4 w-full resize-none bg-[linear-gradient(transparent_calc(2rem-1px),hsl(var(--border)/0.7)_calc(2rem-1px))] bg-[length:100%_2rem] bg-local text-[15px] leading-8 text-foreground outline-none placeholder:text-muted-foreground/40 sm:text-base sm:leading-8"
                  />

                  <div className="mt-6 flex items-end justify-between gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Warmly,</p>
                      <p
                        className={`mt-1 font-serif text-2xl italic transition-colors duration-300 sm:text-3xl ${
                          formData.name.trim() ? "text-foreground" : "text-muted-foreground/35"
                        }`}
                      >
                        {signature}
                      </p>
                    </div>
                    <span className="pb-1 font-mono text-[11px] tabular-nums text-muted-foreground/70">
                      {formData.message.length} chars
                    </span>
                  </div>
                </div>

                {/* Dispatch */}
                <div className="mt-8 flex flex-col gap-3 border-t border-border px-6 py-6 sm:mt-10 sm:flex-row sm:items-center sm:justify-between sm:px-10 sm:py-7">
                  <span className="text-xs text-muted-foreground">Send by</span>
                  <div className="flex flex-col gap-3 xs:flex-row">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleSendWhatsApp}
                      className="group inline-flex items-center justify-center gap-2.5 rounded-full border border-border px-6 py-3 text-sm font-medium text-foreground transition-colors duration-300 hover:border-foreground/40 disabled:opacity-60"
                    >
                      <i className="fab fa-whatsapp text-[15px] text-[#25D366]" aria-hidden="true" />
                      WhatsApp
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="group inline-flex items-center justify-center gap-3 rounded-full bg-foreground px-7 py-3 text-sm font-medium text-background transition-opacity duration-300 hover:opacity-90 disabled:opacity-60"
                    >
                      Email
                      <span
                        aria-hidden="true"
                        className="inline-block transition-transform duration-500 ease-out group-hover:translate-x-1"
                      >
                        →
                      </span>
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
