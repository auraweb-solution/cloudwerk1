import { useSEO } from '@/hooks/use-seo';
import { FAQ_ITEMS } from '@/lib/faq';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { Hero } from '@/components/landing/Hero';
import { TrustStrip } from '@/components/landing/TrustStrip';
import { Audiences } from '@/components/landing/Audiences';
import { Features } from '@/components/landing/Features';
import { Security } from '@/components/landing/Security';
import { WhiteLabel } from '@/components/landing/WhiteLabel';
import { Pricing } from '@/components/landing/Pricing';
import { Faq } from '@/components/landing/Faq';
import { CtaBand } from '@/components/landing/CtaBand';

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ_ITEMS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
};

export default function Index() {
  useSEO({
    title: 'Cloudwerk365 – DSGVO-Cloud aus Deutschland',
    description: 'Sichere Cloud mit Serverstandort Deutschland, PIN-Login per E-Mail und White-Label für Unternehmen. Für Privat- und Geschäftskunden.'
  });

  return (
    <>
			<SiteHeader />
			<main data-ev-id="ev_1cb399b0df">
				<Hero />
				<TrustStrip />
				<Audiences />
				<Features />
				<Security />
				<WhiteLabel />
				<Pricing />
				<Faq />
				<CtaBand />
			</main>
			<SiteFooter />
			<script data-ev-id="ev_676bfed304" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
		</>);

}