'use client';

import React from 'react';
import Link from 'next/link';
import { LaTuDao } from '@/components/HoaTiet';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { useChanhToaMassTimes } from '@/lib/useChanhToaMassTimes';

export default function Footer() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const chanhToa = useChanhToaMassTimes();

  // Hide footer on admin pages
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  // Format giờ lễ
  const weekdayStr = chanhToa.weekdayMass && chanhToa.weekdayMass.length > 0
    ? chanhToa.weekdayMass.join(', ')
    : '05:15, 17:45';

  const saturdayStr = chanhToa.saturdayMass && chanhToa.saturdayMass.length > 0
    ? chanhToa.saturdayMass.join(', ')
    : null;

  const sundayStr = chanhToa.sundayMass && chanhToa.sundayMass.length > 0
    ? chanhToa.sundayMass.join(', ')
    : '05:15, 07:30, 16:30, 18:30';

  const addressStr = chanhToa.address || '32 Hùng Vương, Phường 7, TP. Mỹ Tho, Tiền Giang';

  const TRA_CUU = [
    ['/kinh-thanh', 'Kinh Thánh trọn bộ 73 sách'],
    ['/gioi-thieu', t.footerCathedralHistory || 'Giới thiệu Xứ Đoàn & Lịch sử Chánh Tòa'],
    ['/gio-le', t.footerLookupMass || 'Tra cứu giờ lễ 27 Giáo phận toàn quốc'],
    ['/kinh-nguyen', t.footer216Prayers || 'Kinh Nguyện & Mân Côi'],
    ['/van-dap', t.footerGLHTCG || 'Vấn đáp Giáo Lý Hội Thánh']
  ];
  const LIEN_KET = [
    ['https://tnttgioitremytho.com/', 'TNTT Giáo Phận Mỹ Tho'],
    ['https://tntt.vn/', 'Tổng Liên Đoàn TNTT VN (Anrê Phú Yên)'],
    ['https://giaophanmytho.net', t.footerDioceseMyTho || 'Giáo Phận Mỹ Tho'],
    ['https://hdgmvietnam.com', t.footerHdgmvn || 'Hội Đồng Giám Mục Việt Nam'],
    ['https://www.vaticannews.va/vi.html', t.footerVaticanNews || 'Vatican News']
  ];

  return (
    <footer className="chan-trang">
      <LaTuDao className="chan-trang-la" />
      <div className="chan-trang-khung">
        <div className="footer-grid">
          <div>
            <h2>{t.footerChapterName || 'Xứ Đoàn Các Thánh Tử Đạo Việt Nam'}</h2>
            <ul>
              <li>{t.subtitle || 'Giáo Xứ Chánh Tòa, Giáo phận Mỹ Tho'}</li>
              <li>{addressStr}</li>
              <li><a href="mailto:notification2411.huynhdutruong@gmail.com">notification2411.huynhdutruong@gmail.com</a></li>
            </ul>
          </div>

          {/* Giờ lễ lấy trực tiếp từ cơ sở dữ liệu Chánh Tòa */}
          <div>
            <h2>{t.footerMassTimesTitle || 'Giờ Thánh Lễ'}</h2>
            <ul>
              <li><strong>{t.footerWeekday || 'Ngày thường'}:</strong> {weekdayStr}</li>
              {saturdayStr && <li><strong>Thứ Bảy:</strong> {saturdayStr}</li>}
              <li><strong>{t.footerSunday || 'Chúa Nhật'}:</strong> {sundayStr}</li>
              <li>{t.footerConfession || 'Bí tích Giải tội: Trước và sau các Thánh lễ'}</li>
            </ul>
          </div>

          <div>
            <h2>{t.footerPastoralTitle || 'Mục Vụ & Tra Cứu'}</h2>
            <ul>{TRA_CUU.map(([href, ten]) => <li key={href}><Link href={href}>{ten}</Link></li>)}</ul>
          </div>

          <div>
            <h2>{t.footerOfficialLinksTitle || 'Liên Kết Chính Thức'}</h2>
            <ul>{LIEN_KET.map(([href, ten]) => <li key={href}><a href={href} target="_blank" rel="noopener noreferrer">{ten}</a></li>)}</ul>
          </div>
        </div>

        <div className="chan-trang-cuoi">
          <p>&copy; {new Date().getFullYear()} {t.footerCopyrightText || 'Xứ Đoàn Các Thánh Tử Đạo Việt Nam, Giáo Xứ Chánh Tòa Mỹ Tho.'}</p>
          <p>{t.footerDevelopedBy || 'Thực hiện bởi'} <a href="https://www.hugowishpax.studio" target="_blank" rel="noopener noreferrer"><strong>Hugo Studio</strong></a></p>
        </div>
      </div>
    </footer>
  );
}
