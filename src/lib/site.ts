import { routing } from "@/i18n/routing";

export const siteUrl = "https://otiagopereira.dev";

export const localeUrl = (locale: string) => `${siteUrl}/${locale}`;

export const languageAlternates = Object.fromEntries(
  routing.locales.map((locale) => [locale, localeUrl(locale)])
);
