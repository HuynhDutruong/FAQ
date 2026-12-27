'use client';

import { useState } from 'react';
import FacebookFeed, { TinDau } from '@/components/FacebookFeed';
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
  const { t, lang } = useLanguage();

  const currentVerse = GOSPEL_VERSES[verseIndex];
  const verseText = currentVerse?.texts[lang] || currentVerse?.texts.vi || t.description;

  return (
    <main style={{ flex: 1 }}>
      <h1 className="sr-only">
        Xứ Đoàn Các Thánh Tử Đạo Việt Nam — Giáo Xứ Chánh Tòa Giáo Phận Mỹ Tho
      </h1>

      <MoDau />

      <TinDau />

      <div style={{ width: '100%', maxWidth: '1140px', margin: '0 auto', padding: '24px 16px 48px' }} className="home-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          <FacebookFeed />
        </div>

        <SidebarWidgets verseText={verseText} />
      </div>
    </main>
  );
}
