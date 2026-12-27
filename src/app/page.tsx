'use client';

import { useState } from 'react';
import FacebookFeed from '@/components/FacebookFeed';
import NoticeBoard from '@/components/NoticeBoard';
import MoDau from '@/components/MoDau';
import dynamic from 'next/dynamic';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { GOSPEL_VERSES, getDailyGospelVerseIndex } from '@/lib/gospelVerses';

// Lời Chúa và lịch phụng vụ phụ thuộc ngày của người xem, nên chỉ dựng ở trình duyệt:
// bản HTML tĩnh mang ngày lúc build, lệch là React báo lỗi hydrate #418.
const SidebarWidgets = dynamic(() => import('@/components/SidebarWidgets'), {
  ssr: false,
  loading: () => <div className="skeleton" style={{ minHeight: '900px' }} />
});

export default function Home() {
  const [verseIndex] = useState(() => getDailyGospelVerseIndex());
  const [feedFilter, setFeedFilter] = useState<'all' | 'notice' | 'news'>('all');
  const { t, lang } = useLanguage();

  const currentVerse = GOSPEL_VERSES[verseIndex];
  const verseText = currentVerse?.texts[lang] || currentVerse?.texts.vi || t.description;

  const handleSelectNoticeFilter = () => {
    setFeedFilter('notice');
    setTimeout(() => {
      const feedEl =
        document.getElementById('facebook-notice-feed') ||
        document.getElementById('facebook-news-feed');
      if (feedEl) {
        feedEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  return (
    <main style={{ flex: 1 }}>
      <h1 className="sr-only">
        Xứ Đoàn Các Thánh Tử Đạo Việt Nam — Giáo Xứ Chánh Tòa Giáo Phận Mỹ Tho
      </h1>

      <MoDau />

      <div style={{ width: '100%', maxWidth: '1140px', margin: '0 auto', padding: '24px 16px 48px' }} className="home-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          
          {/* DÒNG BÀI VIẾT & BỘ LỌC ĐA NĂNG */}
          <section>
            <div className="hdgm-section-head">
              <h2 className="hdgm-section-title">{t.newsLatestTitle || 'Bài Viết & Sinh Hoạt'}</h2>
            </div>
            <FacebookFeed
              category={feedFilter}
              onCategoryChange={(newCat) => setFeedFilter(newCat)}
            />
          </section>

          {/* BẢNG THÔNG BÁO XỨ ĐOÀN - NẰM Ở DƯỚI BẢNG BÀI VIẾT */}
          <NoticeBoard onSelectNoticeFilter={handleSelectNoticeFilter} />
        </div>

        <SidebarWidgets verseText={verseText} />
      </div>
    </main>
  );
}
