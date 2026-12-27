'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import NutSangToi from '@/components/NutSangToi';
import LanguageSwitcher from './LanguageSwitcher';
import dynamic from 'next/dynamic';

// OmniSearch kéo theo PRAYERS, FAITH_FAQS, BIBLE_BOOKS và danh sách giáo phận
// (~140KB) nhưng chỉ dùng khi người dùng bấm tìm kiếm — nạp động.
const OmniSearch = dynamic(() => import('@/components/OmniSearch'), {
  ssr: false,
  loading: () => <span style={{ display: 'inline-block', width: 34, height: 34 }} />
});
import { useLanguage } from '@/lib/i18n/LanguageContext';

export default function SiteHeader() {
  const pathname = usePathname();
  const { t } = useLanguage();

  if (pathname.startsWith('/admin')) return null;

  const NAV = [
    { href: '/', label: t.navHome || 'Trang Chủ' },
    { href: '/kinh-thanh', label: 'Kinh Thánh' },
    { href: '/gioi-thieu', label: t.navIntro || 'Giới Thiệu' },
    { href: '/gio-le', label: t.navMassTimes || 'Giờ Lễ' },
    { href: '/kinh-nguyen', label: t.navPrayers || 'Kinh Nguyện' },
    { href: '/van-dap', label: t.navFAQ || 'Vấn Đáp' }
  ];

  return (
    <header className="dau-trang">
      <div className="dau-trang-tren">
        <div className="dau-trang-khung">
          <Link href="/" className="dau-trang-ten">
            <span className="dau-trang-logo">
              <Image src="/logo.jpg" alt="Logo TNTT" fill sizes="48px" style={{ objectFit: 'contain' }} priority />
            </span>
            <span style={{ minWidth: 0 }}>
              <b>{t.headerChapter || 'Xứ Đoàn TNTT Chánh Tòa'}</b>
              <small>{t.headerCathedral || 'Giáo Xứ Chánh Tòa, Giáo phận Mỹ Tho'}</small>
            </span>
          </Link>
          <div className="dau-trang-nut">
            <OmniSearch />
            <NutSangToi />
            <LanguageSwitcher />
          </div>
        </div>
      </div>

      {/* Trên điện thoại MobileBottomNav thay thanh này (ẩn theo class site-header-nav-bar) */}
      <nav translate="no" className="site-header-nav-bar" aria-label="Điều hướng chính">
        <div>
          {NAV.map(item => {
            const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href} className={active ? 'active' : undefined} aria-current={active ? 'page' : undefined}>
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
