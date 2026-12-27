import { gioTheoThu } from '@/lib/lichLe';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DEFAULT_CHANH_TOA_INFO, getMassTimeById } from '@/lib/massTimes';
import { dioceseLabel } from '@/lib/dioceses';
import { gon, trang } from '@/lib/seo';
import { tuKhoa } from '@/lib/tuKhoa';
import ChurchDetailView from '@/components/ChurchDetailView';

const BASE_URL = 'https://chanhtoa.tnttgiaophanmytho.online';

/** "05:30" -> mục openingHoursSpecification kéo dài 1 giờ cho một thánh lễ. */
function massSlots(days: string[], times: string[] = []) {
  return times
    .filter((t) => /^\d{1,2}:\d{2}$/.test(t.trim()))
    .map((t) => {
      const [h, m] = t.trim().split(':').map(Number);
      const opens = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      const closes = `${String((h + 1) % 24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      return { '@type': 'OpeningHoursSpecification', dayOfWeek: days, opens, closes };
    });
}

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const item = await getMassTimeById(id);

  if (!item) {
    return {
      title: 'Không Tìm Thấy Giáo Xứ | Tra Cứu Giờ Lễ Toàn Quốc',
      description: 'Không tìm thấy thông tin giáo xứ này trong hệ thống tra cứu giờ lễ.'
    };
  }

  const dioceseName = item.diocese ? dioceseLabel(item.diocese) : 'Việt Nam';
  const chanhToa = id === DEFAULT_CHANH_TOA_INFO.id;
  const nha = chanhToa ? 'nhà thờ Chánh Tòa Mỹ Tho' : item.parish;
  const gio = [['Chúa Nhật', item.sundayMass], ['Ngày thường', item.weekdayMass], ['Thứ Bảy', item.saturdayMass]]
    .filter(([, g]) => g?.length).map(([ten, g]) => `${ten} ${(g as string[]).join(', ')}`).join('. ');

  return trang({
    duong: `/gio-le/${id}`,
    ten: chanhToa ? 'Giờ lễ nhà thờ Chánh Tòa Mỹ Tho hôm nay' : gon(`Giờ lễ ${nha}, ${dioceseName}`, 65),
    moTa: gon(`Giờ lễ ${nha}${gio ? `: ${gio}` : ', địa chỉ và đường đi'}. ${item.address ? `Địa chỉ: ${item.address}.` : ''} ${dioceseName}.`),
    anh: chanhToa ? '/images/nhatho1.jpg' : undefined,
    tuKhoa: chanhToa
      ? tuKhoa('gioLe')
      : [`giờ lễ ${item.parish}`, `nhà thờ ${item.parish.replace(/^(Giáo xứ|Nhà thờ|Giáo họ)\s+/i, '')}`, item.parish, `giờ lễ ${dioceseName}`, `các nhà thờ ${dioceseName}`, `giờ lễ ${item.province || dioceseName}`]
  });
}

export default async function ChurchDetailPage({ params }: Props) {
  const { id } = await params;
  const item = await getMassTimeById(id);

  if (!item) {
    notFound();
  }

  const dioceseName = item.diocese ? dioceseLabel(item.diocese) : 'Việt Nam';

  // CatholicChurch + giờ lễ dạng openingHoursSpecification: đây là tín hiệu
  // Google dùng để xếp hạng truy vấn "giờ lễ <tên nhà thờ>" và hiển thị trên Maps.
  const churchLd = {
    '@context': 'https://schema.org',
    '@type': 'CatholicChurch',
    '@id': id === DEFAULT_CHANH_TOA_INFO.id ? `${BASE_URL}/#nha-tho` : `${BASE_URL}/gio-le/${id}#church`,
    name: id === DEFAULT_CHANH_TOA_INFO.id ? 'Nhà thờ Chánh Tòa Mỹ Tho' : item.parish,
    url: `${BASE_URL}/gio-le/${id}`,
    ...(item.address
      ? {
          address: {
            '@type': 'PostalAddress',
            streetAddress: item.address,
            addressRegion: item.province || undefined,
            addressCountry: 'VN'
          }
        }
      : {}),
    ...(typeof item.lat === 'number' && typeof item.lng === 'number'
      ? { geo: { '@type': 'GeoCoordinates', latitude: item.lat, longitude: item.lng } }
      : {}),
    containedInPlace: { '@type': 'AdministrativeArea', name: dioceseName },
    isPartOf: { '@id': `${BASE_URL}/#website` },
    openingHoursSpecification: [
      ...['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].flatMap((ngay, thu) => massSlots([ngay], gioTheoThu(item, thu)))
    ]
  };

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: BASE_URL },
      { '@type': 'ListItem', position: 2, name: 'Tra cứu giờ lễ', item: `${BASE_URL}/gio-le` },
      { '@type': 'ListItem', position: 3, name: item.parish, item: `${BASE_URL}/gio-le/${id}` }
    ]
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(churchLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <ChurchDetailView item={item} />
    </>
  );
}
