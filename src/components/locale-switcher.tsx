'use client';

import { Fragment } from 'react';
import { useLocale } from 'next-intl';
import { getPathname, usePathname } from '@/i18n/routing';

const LOCALES = [
  { code: 'pt', name: 'Português' },
  { code: 'en', name: 'English' },
] as const;

export function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();

  return (
    <div className="flex items-center gap-2">
      {LOCALES.map(({ code, name }, i) => (
        <Fragment key={code}>
          {i > 0 && (
            <span aria-hidden="true" className="text-xs text-muted-foreground/30">|</span>
          )}
          {/* <a> em vez de Link: a navegação no cliente recria o layout raiz e seus scripts, que o React não executa. */}
          <a
            href={getPathname({ href: pathname, locale: code })}
            lang={code}
            hrefLang={code}
            aria-label={`${code.toUpperCase()}, ${name}`}
            aria-current={locale === code ? 'true' : undefined}
            className={`inline-flex min-h-6 min-w-6 items-center justify-center text-xs font-bold transition-colors ${
              locale === code
                ? 'text-primary underline underline-offset-4'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {code.toUpperCase()}
          </a>
        </Fragment>
      ))}
    </div>
  );
}
