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
    { href: '/kinh-thanh', label: t.navBible },
    { href: '/gioi-thieu', label: t.navIntro || 'Giới Thiệu' },
    { href: '/gio-le', label: t.navMassTimes || 'Giờ Lễ' },
    { href: '/kinh-nguyen', label: t.navPrayers || 'Kinh Nguyện' },
    { href: '/van-dap', label: t.navFAQ || 'Vấn Đáp' }
  ];

  return (
    <header className="dau-trang">
      <div className="dau-trang-khung">
        <Link href="/" className="dau-trang-ten">
          <span className="dau-trang-logo">
            <Image src="/logo.jpg" alt="Trang chủ" fill sizes="52px" style={{ objectFit: 'contain' }} priority />
          </span>
          <span>
            <b>{t.headerChapter || 'Xứ Đoàn TNTT Chánh Tòa'}</b>
            <small>{t.headerCathedral || 'Giáo Xứ Chánh Tòa, Giáo phận Mỹ Tho'}</small>
          </span>
        </Link>
        {/* Trên điện thoại MobileBottomNav thay thanh này (ẩn theo class site-header-nav-bar) */}
        <nav translate="no" className="site-header-nav-bar" aria-label="Điều hướng chính">
          {NAV.map(item => (
            <Link key={item.href} href={item.href} aria-current={pathname.startsWith(item.href) ? 'page' : undefined}>{item.label}</Link>
          ))}
        </nav>
        <div className="dau-trang-nut">
          <OmniSearch />
          <NutSangToi />
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
