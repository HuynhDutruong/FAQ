import type { Metadata } from 'next';
import { TEN_NHA_THO, TEN_XU_DOAN } from './tuKhoa';

export const GOC = 'https://chanhtoa.tnttgiaophanmytho.online';
const TEN_TRANG = 'Xứ Đoàn Các Thánh Tử Đạo Việt Nam, Chánh Tòa Mỹ Tho';

interface Trang { duong: string; ten: string; moTa: string; anh?: string; tuKhoa?: string[]; loai?: 'website' | 'article' }

/** Thẻ đầu trang. Next thay nguyên khối openGraph của trang cha, nên ảnh phải khai lại ở từng trang. */
export function trang({ duong, ten, moTa, anh = '/opengraph-image', tuKhoa, loai = 'website' }: Trang): Metadata {
  const url = GOC + duong;
  const images = [{ url: anh, alt: ten }];
  return {
    title: { absolute: ten },
    description: moTa,
    keywords: tuKhoa,
    alternates: { canonical: url },
    openGraph: { type: loai, locale: 'vi_VN', siteName: TEN_TRANG, title: ten, description: moTa, url, images },
    twitter: { card: 'summary_large_image', title: ten, description: moTa, images }
  };
}

/** Cắt ở ranh giới từ cho vừa ô mô tả của Google. */
export const gon = (s: string, max = 160) => {
  const t = s.replace(/\s+/g, ' ').trim();
  return t.length <= max ? t : `${t.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
};

export const Ld = ({ du }: { du: object }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(du).replace(/</g, '\\u003c') }} />
);

/** Đường dẫn phân cấp: [tên, đường] tính từ sau Trang chủ. */
export const LdDuong = ({ cac }: { cac: [string, string][] }) => (
  <Ld du={{
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: ([['Trang chủ', '/']] as [string, string][]).concat(cac).map(([name, d], i) => ({ '@type': 'ListItem', position: i + 1, name, item: GOC + (d === '/' ? '' : d) }))
  }} />
);

/** Bài khảo cứu trong mục Giới thiệu. */
export const LdBai = ({ duong, ten, moTa, anh, ngan }: { duong: string; ten: string; moTa: string; anh: string; ngan: string }) => (
  <>
    <Ld du={{
      '@context': 'https://schema.org', '@type': 'Article', headline: ten, description: moTa, image: GOC + anh, inLanguage: 'vi-VN',
      mainEntityOfPage: GOC + duong, isPartOf: { '@id': `${GOC}/#website` }, about: { '@id': `${GOC}/#nha-tho` },
      author: { '@id': `${GOC}/#organization` }, publisher: { '@id': `${GOC}/#organization` }
    }} />
    <LdDuong cac={[['Giới thiệu', '/gioi-thieu'], [ngan, duong]]} />
  </>
);

/** Danh tính của trang: xứ đoàn, nhà thờ và website, kèm mọi cách người ta gọi tên. */
export const DANH_TINH = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization', '@id': `${GOC}/#organization`, name: TEN_XU_DOAN[0], alternateName: TEN_XU_DOAN.slice(1), url: GOC, logo: `${GOC}/logo.jpg`,
      foundingDate: '2005', areaServed: 'Mỹ Tho, Tiền Giang', knowsAbout: ['Thiếu Nhi Thánh Thể', 'Giáo lý Công giáo', 'Giáo phận Mỹ Tho'],
      parentOrganization: { '@id': `${GOC}/#nha-tho` }
    },
    {
      '@type': 'CatholicChurch', '@id': `${GOC}/#nha-tho`, name: TEN_NHA_THO[0], alternateName: TEN_NHA_THO.slice(1), url: `${GOC}/gio-le/mt-my-tho-chanh-toa`,
      image: `${GOC}/images/nhatho1.jpg`, hasMap: 'https://www.google.com/maps/search/?api=1&query=10.361482,106.364973',
      address: { '@type': 'PostalAddress', streetAddress: '32 Hùng Vương, Phường 7', addressLocality: 'Mỹ Tho', addressRegion: 'Tiền Giang', addressCountry: 'VN' },
      geo: { '@type': 'GeoCoordinates', latitude: 10.361482, longitude: 106.364973 },
      parentOrganization: { '@type': 'Organization', name: 'Giáo phận Mỹ Tho', url: 'https://giaophanmytho.net' }
    },
    {
      '@type': 'WebSite', '@id': `${GOC}/#website`, name: TEN_TRANG, alternateName: ['Chánh Tòa Mỹ Tho', 'Xứ Đoàn Chánh Tòa Mỹ Tho', 'TNTT Chánh Tòa Mỹ Tho'], url: GOC, inLanguage: 'vi-VN', publisher: { '@id': `${GOC}/#organization` },
      potentialAction: { '@type': 'SearchAction', target: { '@type': 'EntryPoint', urlTemplate: `${GOC}/gio-le?q={search_term_string}` }, 'query-input': 'required name=search_term_string' }
    }
  ]
};
