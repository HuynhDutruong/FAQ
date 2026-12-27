'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Share2, Users } from 'lucide-react';
import { BIBLE_BOOKS, BibleBookInfo, getBibleBookArtwork } from '@/lib/bible';
import { getCatholicBookIntro } from '@/lib/bible/bibleIntroductions';
import { removeAccents } from '@/lib/textUtils';
import BibleCardShareModal from '@/components/BibleCardShareModal';
import Modal from '@/components/Modal';
import { DauMuc, NutLoc, OTim } from '@/components/Muc';

const GIAO_UOC = [
  { id: 'all', label: 'Tất cả' },
  { id: 'old', label: 'Cựu Ước' },
  { id: 'new', label: 'Tân Ước' }
] as const;
type GiaoUoc = (typeof GIAO_UOC)[number]['id'];

export default function KinhThanhPage() {
  const [giaoUoc, setGiaoUoc] = useState<GiaoUoc>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sach, setSach] = useState<BibleBookInfo | null>(null);
  const [shareModalBook, setShareModalBook] = useState<BibleBookInfo | null>(null);

  // Xếp theo nhóm sách, giữ thứ tự quy điển
  const nhom = useMemo(() => {
    const q = removeAccents(searchQuery.trim().toLowerCase());
    const m = new Map<string, BibleBookInfo[]>();
    for (const b of BIBLE_BOOKS) {
      if (giaoUoc !== 'all' && b.testament !== giaoUoc) continue;
      if (q && ![b.name, b.code, b.shortName, b.groupLabel].some((t) => removeAccents(t.toLowerCase()).includes(q))) continue;
      m.set(b.groupLabel, [...(m.get(b.groupLabel) ?? []), b]);
    }
    return [...m];
  }, [giaoUoc, searchQuery]);

  const intro = sach && getCatholicBookIntro(sach.id, sach.name, sach.groupLabel, sach.totalChapters);

  return (
    <main className="trang-muc">
      <DauMuc ten="Kinh Thánh" mo="Trọn bộ 73 sách. Bản dịch của Nhóm Phiên Dịch Các Giờ Kinh Phụng Vụ.">
        <Link href="/kinh-thanh/nhan-vat"><Users size={20} /> Nhân vật Kinh Thánh</Link>
      </DauMuc>

      <div className="thanh-loc">
        <OTim nhan="Tìm sách, ví dụ: Sáng Thế, Mt" giaTri={searchQuery} doi={setSearchQuery} />
        <NutLoc nhan="Giao ước" cac={[...GIAO_UOC]} chon={giaoUoc} doi={setGiaoUoc} />
      </div>

      {nhom.length === 0 && (
        <div className="muc-trong">
          <p>Không có sách nào khớp.</p>
          <button type="button" onClick={() => { setSearchQuery(''); setGiaoUoc('all'); }}>Xem tất cả sách</button>
        </div>
      )}

      {nhom.map(([ten, cac]) => (
        <section key={ten} className="nhom-sach">
          <h2>{ten}</h2>
          <div>
            {cac.map((b) => (
              <button key={b.id} type="button" onClick={() => setSach(b)}>
                <img src={getBibleBookArtwork(b.id, b.group).imageUrl} alt="" loading="lazy" />
                <b>{b.name}</b>
                <small>{b.totalChapters} chương</small>
              </button>
            ))}
          </div>
        </section>
      ))}

      {sach && intro && (
        <Modal isOpen onClose={() => setSach(null)} title={sach.name}>
          <div className="chon-chuong">
            <h3>Chọn chương</h3>
            <div>
              {Array.from({ length: sach.totalChapters }, (_, i) => (
                <Link key={i} href={`/kinh-thanh/${sach.id}/${i + 1}`}>{i + 1}</Link>
              ))}
            </div>
            <blockquote>{intro.keyVerse}</blockquote>
            <h3>Bối cảnh và tác giả</h3>
            <p>{intro.authorContext}</p>
            <h3>Sứ điệp</h3>
            <p>{intro.coreMessage}</p>
            <div className="nut-hang">
              <button type="button" onClick={() => { setShareModalBook(sach); setSach(null); }}><Share2 size={18} /> Chia sẻ Lời Chúa</button>
            </div>
          </div>
        </Modal>
      )}

      {/* Share Collectible Card Modal */}
      {shareModalBook && (() => {
        const shareArt = getBibleBookArtwork(shareModalBook.id, shareModalBook.group);
        const shareIntro = getCatholicBookIntro(shareModalBook.id, shareModalBook.name, shareModalBook.groupLabel, shareModalBook.totalChapters);
        return (
          <BibleCardShareModal
            isOpen={true}
            onClose={() => setShareModalBook(null)}
            book={shareModalBook}
            artwork={shareArt}
            intro={shareIntro}
          />
        );
      })()}

    </main>
  );
}
