import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import CoChu from '@/components/CoChu';
import LoiKinh from '@/components/LoiKinh';
import { DauMuc } from '@/components/Muc';
import NutKinh from '@/components/NutKinh';
import { TRANH, TenTranh } from '@/lib/tranh';
import { PRAYERS, PRAYER_CATEGORIES } from '@/lib/prayersData';

const BASE_URL = 'https://chanhtoa.tnttgiaophanmytho.online';

type Params = { params: Promise<{ slug: string }> };

/** 39 trang tĩnh — mỗi bản kinh một URL thật thay cho /kinh-nguyen?id=... */
export function generateStaticParams() {
  return PRAYERS.map((p) => ({ slug: p.id }));
}

export const dynamicParams = false;

function getPrayer(slug: string) {
  return PRAYERS.find((p) => p.id === slug);
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const prayer = getPrayer(slug);
  if (!prayer) return {};

  const cat = PRAYER_CATEGORIES.find((c) => c.id === prayer.category);
  const excerpt = prayer.content.replace(/\s+/g, ' ').trim().slice(0, 155);

  return {
    title: `${prayer.title}${prayer.latinTitle ? ` (${prayer.latinTitle})` : ''} — Bản Kinh Công Giáo Đầy Đủ`,
    description: `Toàn văn ${prayer.title} theo bản kinh Công giáo Việt Nam${cat ? `, thuộc nhóm ${cat.label}` : ''}. ${excerpt}`,
    keywords: [prayer.title, prayer.latinTitle, 'kinh nguyện công giáo', cat?.label].filter(Boolean) as string[],
    alternates: { canonical: `${BASE_URL}/kinh-nguyen/${prayer.id}` },
    openGraph: {
      type: 'article',
      title: `${prayer.title} — Bản Kinh Công Giáo Đầy Đủ`,
      description: excerpt,
      url: `${BASE_URL}/kinh-nguyen/${prayer.id}`
    }
  };
}

export default async function PrayerPage({ params }: Params) {
  const { slug } = await params;
  const prayer = getPrayer(slug);
  if (!prayer) notFound();

  const cat = PRAYER_CATEGORIES.find((c) => c.id === prayer.category);
  const tranh = TRANH[(prayer.id in TRANH ? prayer.id : prayer.category) as TenTranh];
  const related = PRAYERS.filter((p) => p.category === prayer.category && p.id !== prayer.id).slice(0, 6);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    '@id': `${BASE_URL}/kinh-nguyen/${prayer.id}#prayer`,
    name: prayer.title,
    alternateName: prayer.latinTitle,
    genre: 'Kinh nguyện Công giáo',
    inLanguage: 'vi-VN',
    text: prayer.content,
    isPartOf: { '@id': `${BASE_URL}/#website` },
    publisher: { '@id': `${BASE_URL}/#organization` }
  };

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: BASE_URL },
      { '@type': 'ListItem', position: 2, name: 'Kinh Nguyện', item: `${BASE_URL}/kinh-nguyen` },
      { '@type': 'ListItem', position: 3, name: prayer.title, item: `${BASE_URL}/kinh-nguyen/${prayer.id}` }
    ]
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      <main className="trang-muc">
      <DauMuc ten={prayer.title} mo={prayer.latinTitle}><CoChu /></DauMuc>

      <article className="to-kinh">
        <img src={tranh.anh} alt={tranh.ten} style={{ objectPosition: tranh.vt }} />
        <div>
          <LoiKinh content={prayer.content} />
          {prayer.note && <p className="nguon">{prayer.note}</p>}
          <NutKinh id={prayer.id} ten={prayer.title} loi={prayer.content} />
        </div>
      </article>

      <section className="kinh-khac">
        <h2>{cat ? cat.label : 'Kinh khác'}</h2>
        <div className="nut-hang">
          {related.map((p) => <Link key={p.id} href={`/kinh-nguyen/${p.id}`}>{p.title}</Link>)}
          <Link href="/kinh-nguyen">Tất cả kinh</Link>
        </div>
      </section>
      </main>
    </>
  );
}
