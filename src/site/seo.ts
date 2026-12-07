import { brand, profileUrl } from '../brand.ts';
import type { Phase, Season } from '../season.ts';

export function formatUtcDate(timestamp: number, month: 'short' | 'long' = 'short'): string {
  return new Date(timestamp).toLocaleDateString('en-US', {
    month,
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function phaseLabel(phase: Phase): string {
  if (phase === 'upcoming') return 'until the season starts on';
  return phase === 'live' ? 'until the season ends on' : 'The season ended on';
}

export function pageTitle(season: Season, phase: Phase): string {
  if (phase === 'upcoming') return `Fortnite ${season.title} Start Countdown | ${brand.name}`;
  if (phase === 'ended') return `Fortnite ${season.title} Progress | ${brand.name}`;
  return `Fortnite ${season.title} Countdown | ${brand.name}`;
}

export function pageDescription(season: Season, phase: Phase): string {
  const start = formatUtcDate(season.start, 'long');
  const end = formatUtcDate(season.end, 'long');
  if (phase === 'upcoming') {
    return `Live countdown to the start of Fortnite ${season.title} on ${start} (UTC). Track the season launch and real-time progress bar.`;
  }
  if (phase === 'ended') {
    return `Fortnite ${season.title} ran from ${start} to ${end} (UTC). Check back for live progress and a countdown on the next season.`;
  }
  return `Live progress bar and countdown for Fortnite ${season.title}, ending ${end} (UTC). Track how much of the season is complete in real time.`;
}

export function ogImageAlt(season: Season, phase: Phase): string {
  const target = formatUtcDate(phase === 'upcoming' ? season.start : season.end, 'long');
  if (phase === 'upcoming')
    return `Fortnite ${season.title} launch countdown — starts ${target} (UTC) on ${brand.name}`;
  if (phase === 'ended') return `Fortnite ${season.title} complete — ended ${target} (UTC) on ${brand.name}`;
  return `Fortnite ${season.title} live progress bar and countdown — ends ${target} (UTC) on ${brand.name}`;
}

export function structuredData(season: Season, phase: Phase, builtAt: number, ogImageUrl: string) {
  const canonical = new URL('/', brand.url).href;
  const websiteId = `${canonical}#website`;
  const orgId = `${canonical}#organization`;
  const pageId = `${canonical}#webpage`;
  const title = pageTitle(season, phase);
  const description = pageDescription(season, phase);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': orgId,
        name: brand.name,
        url: canonical,
        logo: {
          '@type': 'ImageObject',
          url: new URL('/icon-512.png', brand.url).href,
          width: 512,
          height: 512,
        },
        sameAs: [profileUrl],
      },
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: canonical,
        name: brand.name,
        alternateName: [brand.handle],
        description,
        inLanguage: 'en',
        publisher: { '@id': orgId },
      },
      {
        '@type': 'WebPage',
        '@id': pageId,
        url: canonical,
        name: title,
        description,
        isPartOf: { '@id': websiteId },
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: ogImageUrl,
          width: 1200,
          height: 630,
        },
        datePublished: new Date(Math.min(season.start, builtAt)).toISOString(),
        dateModified: new Date(builtAt).toISOString(),
        inLanguage: 'en',
        about: {
          '@type': 'CreativeWorkSeason',
          name: `Fortnite ${season.title}`,
          startDate: new Date(season.start).toISOString(),
          endDate: new Date(season.end).toISOString(),
          isPartOf: {
            '@type': 'VideoGame',
            name: 'Fortnite',
            publisher: {
              '@type': 'Organization',
              name: 'Epic Games',
            },
          },
        },
      },
    ],
  };
}
