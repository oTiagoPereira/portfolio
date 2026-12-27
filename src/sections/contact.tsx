"use client";

import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { Send, Mail, Loader2 } from "lucide-react";
import { FormField, fieldErrorId, fieldHintId } from "@/components/form-field";
import { GitHubIcon, LinkedInIcon } from "@/components/icons";
import { SectionWrapper, SectionHeader } from "@/components/section-wrapper";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Turnstile } from "@/components/turnstile";
import { personalInfo } from "@/data/portfolio";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";
import { CONTACT_LIMITS } from "@/lib/contact-limits";
import { cn } from "@/lib/utils";
import { useTranslations } from 'next-intl';

import { toast } from "sonner";

const FIELDS = ["name", "email", "message"] as const;
type Field = (typeof FIELDS)[number];

const EMPTY_FORM = { name: "", email: "", message: "", website: "" };
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const ERROR_KEYS: Record<number, string> = {
  403: "form.captcha",
  429: "form.rateLimited",
};

export function Contact() {
  const t = useTranslations('Contact');
  const { ref, isInView, variants } = useScrollAnimation();
  const [isPending, setIsPending] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [invalidFields, setInvalidFields] = useState<Field[]>([]);
  const [isCaptchaUnavailable, setIsCaptchaUnavailable] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaAttempt, setCaptchaAttempt] = useState(0);

  const containerClasses = "mx-auto grid max-w-5xl gap-16 md:grid-cols-2";
  const contactItemClasses = "group flex items-center gap-4 text-[0.9375rem] text-muted-foreground transition-all hover:text-foreground";
  const iconBoxClasses = "flex size-11 items-center justify-center rounded-md border border-border/40 bg-primary/5 text-primary transition-all group-hover:border-primary/30 group-hover:bg-primary/10 group-hover:shadow-[0_0_15px_rgba(255,86,0,0.1)]";
  const inputClasses = "h-12 border-muted-foreground/60 bg-background/50 transition-all";

  const handleCaptchaError = useCallback(() => {
    setCaptchaToken("");
    setIsCaptchaUnavailable(true);
  }, []);

  function getInvalidFields() {
    return FIELDS.filter((field) => {
      const value = form[field].trim();
      if (field === "email") return !/^\S+@\S+\.\S+$/.test(value);
      return value.length < CONTACT_LIMITS[field].min;
    });
  }

  function showInvalidFields(fields: Field[]) {
    setInvalidFields(fields);
    document.getElementById(fields[0])?.focus();
  }

  function getFieldProps(field: Field) {
    const isInvalid = invalidFields.includes(field);
    const descriptions = [
      isInvalid && fieldErrorId(field),
      field === "message" && fieldHintId(field),
    ].filter(Boolean);

    return {
      id: field,
      name: field,
      value: form[field],
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setForm({ ...form, [field]: e.target.value });
        setInvalidFields(invalidFields.filter((invalid) => invalid !== field));
      },
      required: true,
      maxLength: CONTACT_LIMITS[field].max,
      "aria-invalid": isInvalid || undefined,
      "aria-describedby": descriptions.join(" ") || undefined,
      className: inputClasses,
    };
  }

  const getFieldError = (field: Field) =>
    invalidFields.includes(field) ? t(`form.validation.${field}`) : undefined;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isPending) return;

    const invalid = getInvalidFields();
    if (invalid.length > 0) {
      showInvalidFields(invalid);
      return;
    }

    if (TURNSTILE_SITE_KEY && !captchaToken) {
      toast.error(t(isCaptchaUnavailable ? 'form.captchaUnavailable' : 'form.captcha'));
      return;
    }

    setIsPending(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, captchaToken }),
      });

      if (response.status === 400) {
        const { fields = [] } = await response.json();
        const invalid = FIELDS.filter((field) => fields.includes(field));
        if (invalid.length > 0) {
          showInvalidFields(invalid);
          return;
        }
      }

      if (!response.ok) {
        toast.error(t(ERROR_KEYS[response.status] ?? 'form.error'));
        return;
      }

      toast.success(t('form.success'));
      setForm(EMPTY_FORM);
    } catch {
      toast.error(t('form.error'));
    } finally {
      setIsPending(false);
      setCaptchaToken("");
      setIsCaptchaUnavailable(false);
      setCaptchaAttempt((attempt) => attempt + 1);
    }
  }

  return (
    <SectionWrapper id="contact">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeader
          label={t('subtitle')}
          title={t('title')}
          description={t('description')}
        />

        <div ref={ref} className={containerClasses}>
          <motion.div
            variants={variants}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            className="space-y-10"
          >
            <div className="space-y-6">
              <h3 className="text-xl font-bold tracking-tight text-foreground">
                {t('info')}
              </h3>
              <div className="space-y-5">
                <a
                  href={`mailto:${personalInfo.social.email}`}
                  className={contactItemClasses}
                >
                  <span className={iconBoxClasses}>
                    <Mail className="size-5" />
                  </span>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Email</span>
                    {personalInfo.social.email}
                  </div>
                </a>
                <a
                  href={personalInfo.social.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={contactItemClasses}
                >
                  <span className={iconBoxClasses}>
                    <GitHubIcon className="size-5" />
                  </span>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">GitHub</span>
                    /{personalInfo.social.github.split("/").pop()}
                  </div>
                </a>
                <a
                  href={personalInfo.social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={contactItemClasses}
                >
                  <span className={iconBoxClasses}>
                    <LinkedInIcon className="size-5" />
                  </span>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">LinkedIn</span>
                    /{personalInfo.social.linkedin.split("/").pop()}
                  </div>
                </a>
              </div>
            </div>
          </motion.div>

          <motion.form
            variants={variants}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            onSubmit={handleSubmit}
            noValidate
            className="space-y-4 rounded-lg border border-border/40 bg-background/30 p-8 backdrop-blur-sm"
          >
            <FormField id="name" label={t('form.name')} error={getFieldError("name")}>
              <Input {...getFieldProps("name")} autoComplete="name" />
            </FormField>
            <FormField id="email" label={t('form.email')} error={getFieldError("email")}>
              <Input {...getFieldProps("email")} type="email" autoComplete="email" />
            </FormField>
            <FormField
              id="message"
              label={t('form.message')}
              error={getFieldError("message")}
              hint={`${form.message.length}/${CONTACT_LIMITS.message.max}`}
            >
              <Textarea
                {...getFieldProps("message")}
                rows={5}
                className={cn(inputClasses, "h-auto resize-none")}
              />
            </FormField>
            <input
              type="text"
              name="website"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />
            {TURNSTILE_SITE_KEY && isInView && (
              <Turnstile
                key={captchaAttempt}
                siteKey={TURNSTILE_SITE_KEY}
                onToken={setCaptchaToken}
                onError={handleCaptchaError}
              />
            )}
            {isCaptchaUnavailable && !captchaToken && (
              <p role="alert" className="text-sm text-destructive">
                {t('form.captchaUnavailable')}
              </p>
            )}
            <Button
              type="submit"
              disabled={isPending}
              focusableWhenDisabled
              className="h-12 w-full rounded-md font-bold tracking-wide shadow-lg shadow-primary/5 transition-all hover:scale-[1.01] active:scale-98"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 size-5 animate-spin" />
                  {t('form.sending')}
                </>
              ) : (
                <>
                  <Send className="mr-2 size-5" />
                  {t('form.send')}
                </>
              )}
            </Button>
          </motion.form>
        </div>
      </div>
    </SectionWrapper>
  );
}
