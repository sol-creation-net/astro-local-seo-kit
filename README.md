# astro-local-seo-kit

**Type-safe Local SEO, JSON-LD Schema, IndexNow & Apache Performance Kit for fast static Astro websites in the DACH region (Germany / Austria / Switzerland).**

> 🌐 **Live Interactive JSON-LD Generator & Checkliste:** [sol-creation-net.github.io/astro-local-seo-kit](https://sol-creation-net.github.io/astro-local-seo-kit/)  
> 🛠 Built & maintained by **[Sol Creation (Moosburg an der Isar)](https://www.sol-creation.net/)**

---

## Warum dieses Kit?

Statische Websites mit **Astro** erreichen mühelos 4× 100 in Google PageSpeed – vorausgesetzt, die technischen SEO- und Hosting-Grundlagen stimmen. In der Praxis scheitern viele KMU-Websites an denselben Stellen:

- Ungültige oder aufgeblähte JSON-LD-Schemas (z. B. fehlende `@id`-Verknüpfung oder falsche `LocalBusiness`-Typen)
- Canonical-/Trailing-Slash- oder `www` vs. non-`www` Duplikate auf klassischem Shared Hosting (All-Inkl, Strato, Ionos, Hetzner)
- Fehlende Security- & Caching-Header (`CSP`, `HSTS`, immutable WebP/WOFF2 Caching)
- Verzögerte Indexierung neuer Unterseiten in Bing / IndexNow-Suchmaschinen

Dieses Repository bündelt unsere schlanken, **Zero-Dependency**-Bausteine aus echten Produktiv-Projekten – sofort kopierbar, MIT-lizenziert und ohne externe Tracking-Skripte.

---

## Enthaltene Bausteine

| Datei | Zweck |
|---|---|
| [`src/schema.ts`](src/schema.ts) | Typsichere TypeScript-Builder für `@graph`-basiertes JSON-LD (`LocalBusiness`, `Organization`, `WebSite`, `Service`, `FAQPage`, `BreadcrumbList`) mit sauberer `@id`-Verknüpfung |
| [`scripts/indexnow.mjs`](scripts/indexnow.mjs) | Zero-Dependency Node 18+ CLI-Skript: liest `dist/sitemap-0.xml` (oder eine beliebige Sitemap) und meldet alle URLs direkt an `api.indexnow.org` |
| [`templates/htaccess-apache-astro.conf`](templates/htaccess-apache-astro.conf) | Produktionsreife Apache-`.htaccess` für statische Astro-Builds: `https://www.`-301-Weiterleitung, CSP/HSTS/Security-Header & Asset-Caching |
| [`docs/index.html`](docs/index.html) | Interaktiver **LocalBusiness JSON-LD Generator** + Local-SEO-, DSGVO- & BFSG-Checkliste (direkt im Browser nutzbar via GitHub Pages) |

---

## Schnellstart

### 1. JSON-LD in Astro einbinden (`src/schema.ts`)

```ts
import { buildLocalBusinessGraph, buildBreadcrumbSchema, serializeJsonLd } from './src/schema';

const graph = buildLocalBusinessGraph({
  siteUrl: 'https://www.beispiel-betrieb.de/',
  businessType: 'LocalBusiness',
  name: 'Musterbetrieb GmbH',
  description: 'Handwerksbetrieb für Heizung, Sanitär & Wärmepumpen in Oberbayern.',
  telephone: '+49 8761 000000',
  email: 'info@beispiel-betrieb.de',
  streetAddress: 'Musterstraße 12',
  postalCode: '85368',
  addressLocality: 'Moosburg an der Isar',
  addressRegion: 'Bayern',
  addressCountry: 'DE',
  areaServed: ['Moosburg an der Isar', 'Freising', 'Landshut', 'Erding'],
  sameAs: ['https://www.linkedin.com/company/beispiel-betrieb'],
});

const jsonLd = serializeJsonLd(graph);
```

In deiner `BaseLayout.astro`:

```astro
<script type="application/ld+json" set:html={jsonLd} />
```

### 2. IndexNow nach jedem Deployment ausführen (`scripts/indexnow.mjs`)

1. Erstelle eine Key-Datei im Root (`public/<DEIN_KEY>.txt`) mit `<DEIN_KEY>` als Inhalt.
2. Starte das Skript nach dem Upload:

```bash
INDEXNOW_HOST="www.beispiel-betrieb.de" \
INDEXNOW_KEY="dein32zeichenkey" \
node scripts/indexnow.mjs dist/sitemap-0.xml
```

### 3. Apache `.htaccess` für Shared Hosting

Kopiere [`templates/htaccess-apache-astro.conf`](templates/htaccess-apache-astro.conf) nach `public/.htaccess`, ersetze `www.beispiel-betrieb.de` durch deine kanonische Domain und passe ggf. die `Content-Security-Policy` an.

---

## Checkliste: 4× 100 & sauberes Local SEO im DACH-Raum

- **Kein Cookie-Banner nötig:** Lokale Fonts (`@fontsource` oder selbst gehostete `.woff2`), keine externen Google-Fonts/CDN-Einbindungen, datensparsame cookiefreie Webanalyse.
- **Saubere NAP-Konsistenz:** Firmenname, Straße, PLZ/Ort, Telefonnummer und kanonische URL (`https://www.…`) identisch auf Website, Impressum, JSON-LD, Google Unternehmensprofil, Bing Places & Apple Business Connect.
- **Barrierefreiheit (BFSG / WCAG 2.1 AA):** Mindestens 4,5:1 Kontrast für Fließtext, sichtbare Tastatur-Fokusrahmen (`:focus-visible`), semantische Landmarks (`<header>`, `<main>`, `<footer>`), saubere `alt`-Texte und zugängliche Formular-Labels.
- **Kanonische URLs:** Exakt eine Ziel-URL pro Seite (kein Mix aus `http`/`https`, `www`/non-`www` oder mit/ohne Trailing Slash).

---

## Lizenz & Autor

Veröffentlicht unter der **MIT-Lizenz** — frei nutzbar für eigene und Kundenprojekte.  
Entwickelt von **[Frank Wehr (@frankw83)](https://github.com/frankw83)** · **[Sol Creation — Webdesign, Apps & Local SEO (Moosburg an der Isar)](https://www.sol-creation.net/)**
