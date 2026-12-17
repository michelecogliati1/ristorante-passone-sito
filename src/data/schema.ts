// ═══════════════════════════════════════════════════════════════════════
// Dati strutturati (schema.org, JSON-LD) del ristorante, dall'audit SEO del 17/12/2026.
// Il Layout li mette in ogni pagina indicizzabile; briciole e immagini responsive le
// aggiunge src/middleware.ts leggendo l'HTML già pronto.
//
// Orari: quelli della CUCINA (12–14.30 e 19.30–22, chiuso il mercoledì), gli stessi del sito.
// La sala è aperta al pubblico 9–16 e 18–24: schema.org non ha un campo per gli orari della
// cucina, e per chi cerca un ristorante contano questi. Dati confermati il 17/12/2026.
// Prezzo: 40–70 € a persona, secondo portate e vino.
// ═══════════════════════════════════════════════════════════════════════
import { CONTATTI } from './contatti';
import { nellaLingua } from '../i18n/rotte';

const GIORNI_APERTI = ['Monday', 'Tuesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** Scheda Google Business del ristorante (link di condivisione del 17/12/2026) */
export const GOOGLE_BUSINESS = 'https://www.google.com/search?kgmid=/g/1thhjcsw';

export function schemaRistorante(site: URL, lingua: 'it' | 'en') {
  const en = lingua === 'en';
  const url = (p: string) => new URL(nellaLingua(lingua)(p), site).href;
  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    '@id': new URL('/#ristorante', site).href,
    name: 'Ristorante Passone',
    description: en
      ? 'Traditional Brianza cooking since 1953 in Montevecchia, in the Valle del Curone Regional Park: lunch and dinner, themed dinners, weddings and events.'
      : 'Cucina brianzola dal 1953 a Montevecchia, nel Parco Regionale della Valle del Curone: pranzi e cene, cene a tema, matrimoni ed eventi.',
    url: url('/'),
    image: new URL('/img/homepage/sala-ingresso-ristorante-passone-montevecchia-hero.webp', site).href,
    logo: new URL('/img/brand/condivisione.png', site).href,
    telephone: '+39 039 9930075',
    email: CONTATTI.email,
    foundingDate: '1953',
    priceRange: '€40–70',
    currenciesAccepted: 'EUR',
    servesCuisine: en ? ['Brianza cuisine', 'Italian cuisine', 'Lombard cuisine'] : ['Cucina brianzola', 'Cucina italiana', 'Cucina lombarda'],
    acceptsReservations: 'True',
    menu: url('/menu-alla-carta/'),
    hasMap: CONTATTI.mappa,
    address: {
      '@type': 'PostalAddress',
      streetAddress: CONTATTI.via,
      postalCode: '23874',
      addressLocality: 'Montevecchia',
      addressRegion: 'LC',
      addressCountry: 'IT',
    },
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: GIORNI_APERTI, opens: '12:00', closes: '14:30' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: GIORNI_APERTI, opens: '19:30', closes: '22:00' },
    ],
    sameAs: [CONTATTI.instagram, CONTATTI.facebook, GOOGLE_BUSINESS],
  };
}

/** JSON pronto per <script type="application/ld+json">, con «<» protetto */
export const jsonLd = (dati: unknown) => JSON.stringify(dati).replace(/</g, '\\u003c');
