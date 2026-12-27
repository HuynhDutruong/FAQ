'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Bookmark, BookmarkCheck, Check, ChevronDown, Copy, Maximize2, Minus, Plus, RotateCcw, Share2 } from 'lucide-react';
import { PRAYERS, PRAYER_CATEGORIES, Prayer } from '@/lib/prayersData';
import { removeAccents } from '@/lib/textUtils';
import LoiKinh from '@/components/LoiKinh';
import { DauMuc, NutLoc, OTim } from '@/components/Muc';

// Thứ trong tuần (0 = Chúa Nhật) đọc mùa ngắm nào
const MUA_NGAM = [
  { id: 'ngam-5-su-vui', ten: 'Năm Sự Vui', ngay: 'Thứ Hai, Thứ Bảy', thu: [1, 6] },
  { id: 'ngam-5-su-sang', ten: 'Năm Sự Sáng', ngay: 'Thứ Năm', thu: [4] },
  { id: 'ngam-5-su-thuong', ten: 'Năm Sự Thương', ngay: 'Thứ Ba, Thứ Sáu', thu: [2, 5] },
  { id: 'ngam-5-su-mung', ten: 'Năm Sự Mừng', ngay: 'Thứ Tư, Chúa Nhật', thu: [0, 3] }
];

// Kinh nào cũng được đánh dấu phổ biến nên bỏ mục đó
const NHOM_KINH = [...PRAYER_CATEGORIES.filter((c) => c.id !== 'popular'), { id: 'favorites', label: 'Đã lưu' }];

const FAVORITES_STORAGE_KEY = 'catholic_favorite_prayers_v2';

export default function KinhNguyenPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [beadCount, setBeadCount] = useState<number>(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [thu, setThu] = useState<number | null>(null);

  const openRosaryMystery = (prayerId: string) => {
    setSelectedCategory('all');
    setSearchQuery('');
    setExpandedId(prayerId);
    setTimeout(() => {
      const el = document.getElementById(prayerId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 150);
  };

  // Thứ và kinh đã lưu chỉ có ở máy người xem
  useEffect(() => {
    setThu(new Date().getDay());
    try {
      const saved = localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (saved) {
        setFavorites(JSON.parse(saved));
      }
    } catch {
      // noop
    }
  }, []);

  const toggleFavorite = (id: string) => {
    let next: string[];
    if (favorites.includes(id)) {
      next = favorites.filter((favId) => favId !== id);
      showToast('Đã bỏ lưu kinh');
    } else {
      next = [...favorites, id];
      showToast('Đã lưu vào danh sách kinh');
    }
    setFavorites(next);
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // noop
    }
  };

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  }, []);

  const handleCopyPrayer = async (prayer: Prayer) => {
    const textToCopy = `${prayer.title.toUpperCase()}\n\n${prayer.content.replace(/###\s*/g, '')}\n\n(Giáo phận Mỹ Tho / Kinh Nguyện Công Giáo)`;
    try {
      await navigator.clipboard.writeText(textToCopy);
      showToast('Đã sao chép nội dung kinh');
    } catch {
      showToast('Không thể sao chép');
    }
  };

  const handleSharePrayer = async (prayer: Prayer) => {
    const shareData = {
      title: prayer.title,
      text: `${prayer.title}\n\n${prayer.content.slice(0, 200)}...`,
      url: `${window.location.origin}/kinh-nguyen/${prayer.id}`
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // user cancelled
      }
    } else {
      handleCopyPrayer(prayer);
    }
  };

  // Filter prayers
  const filteredPrayers = useMemo(() => {
    let list = PRAYERS;

    // Filter by category
    if (selectedCategory === 'favorites') {
      list = list.filter((p) => favorites.includes(p.id));
    } else if (selectedCategory !== 'all') {
      list = list.filter((p) => p.category === selectedCategory);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const q = removeAccents(searchQuery.trim());
      list = list.filter((p) => {
        const titleMatch = removeAccents(p.title).includes(q);
        const latinMatch = p.latinTitle ? removeAccents(p.latinTitle).includes(q) : false;
        const contentMatch = removeAccents(p.content).includes(q);
        return titleMatch || latinMatch || contentMatch;
      });
    }

    return list;
  }, [selectedCategory, searchQuery, favorites]);

  const chuc = Math.floor(beadCount / 10);
  const themHat = () => {
    const moi = beadCount + 1;
    setBeadCount(moi % 50 === 0 ? 0 : moi);
    if (moi % 10 === 0) showToast(moi === 50 ? 'Xong 5 chục. Đọc Kinh Lạy Nữ Vương.' : `Xong chục thứ ${moi / 10}. Đọc Kinh Sáng Danh.`);
  };

  return (
    <main className="trang-muc">
      {toastMessage && <div className="bao-nho" role="status"><Check size={18} /> {toastMessage}</div>}

      <DauMuc ten="Kinh Nguyện" />

      <section className="man-coi">
        <h2>Chuỗi Mân Côi</h2>
        <div className="man-coi-mua">
          {MUA_NGAM.map((m) => (
            <button key={m.id} type="button" className={thu !== null && m.thu.includes(thu) ? 'hom-nay' : undefined} onClick={() => openRosaryMystery(m.id)}>
              <b>{m.ten}</b>
              <small>{thu !== null && m.thu.includes(thu) ? 'Hôm nay' : m.ngay}</small>
            </button>
          ))}
        </div>
        <div className="man-coi-dem">
          <p>Chục thứ {chuc + 1}, hạt {beadCount % 10}</p>
          <div className="hat" aria-hidden="true">
            {Array.from({ length: 10 }, (_, i) => <i key={i} className={i < beadCount % 10 ? 'da-doc' : undefined} />)}
          </div>
          <div>
            <button type="button" onClick={() => setBeadCount(0)} aria-label="Đếm lại từ đầu"><RotateCcw size={20} /></button>
            <button type="button" onClick={() => setBeadCount((n) => Math.max(0, n - 1))} aria-label="Bớt một hạt"><Minus size={20} /></button>
            <button type="button" className="chinh" onClick={themHat}><Plus size={22} /> Kính Mừng</button>
          </div>
        </div>
      </section>

      <div className="thanh-loc">
        <OTim nhan="Tìm kinh, ví dụ: Lạy Cha" giaTri={searchQuery} doi={setSearchQuery} />
        <NutLoc nhan="Nhóm kinh" cac={NHOM_KINH} chon={selectedCategory} doi={setSelectedCategory} />
      </div>

      {filteredPrayers.length === 0 ? (
        <div className="muc-trong">
          <p>{selectedCategory === 'favorites' && !searchQuery ? 'Chưa lưu kinh nào. Mở một kinh rồi bấm Lưu.' : 'Không có kinh nào khớp.'}</p>
          <button type="button" onClick={() => { setSelectedCategory('all'); setSearchQuery(''); }}>Xem tất cả kinh</button>
        </div>
      ) : (
        <div className="ds-mo">
          {filteredPrayers.map((prayer) => {
            const mo = expandedId === prayer.id;
            const daLuu = favorites.includes(prayer.id);
            return (
              <details key={prayer.id} id={prayer.id} open={mo}>
                <summary onClick={(e) => { e.preventDefault(); setExpandedId(mo ? null : prayer.id); }}>
                  <h2>{prayer.title}</h2>
                  <ChevronDown size={24} aria-hidden="true" />
                </summary>
                {mo && (
                  <div className="ds-mo-than">
                    <LoiKinh content={prayer.content} />
                    <div className="nut-hang">
                      <Link href={`/kinh-nguyen/${prayer.id}`}><Maximize2 size={18} /> Chữ lớn</Link>
                      <button type="button" aria-pressed={daLuu} onClick={() => toggleFavorite(prayer.id)}>
                        {daLuu ? <BookmarkCheck size={18} /> : <Bookmark size={18} />} {daLuu ? 'Đã lưu' : 'Lưu'}
                      </button>
                      <button type="button" onClick={() => handleCopyPrayer(prayer)}><Copy size={18} /> Chép</button>
                      <button type="button" onClick={() => handleSharePrayer(prayer)}><Share2 size={18} /> Chia sẻ</button>
                    </div>
                  </div>
                )}
              </details>
            );
          })}
        </div>
      )}

      <p className="muc-nguon">Trích từ Sách Kinh Giáo phận và Nghi thức Phụng vụ của Hội Đồng Giám Mục Việt Nam.</p>
    </main>
  );
}
