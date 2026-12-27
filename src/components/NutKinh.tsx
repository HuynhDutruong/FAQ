'use client';

import { useEffect, useState } from 'react';
import { Bookmark, BookmarkCheck, Copy, Share2 } from 'lucide-react';

const KHOA = 'catholic_favorite_prayers_v2';
export const docKinhDaLuu = (): string[] => {
  try { return JSON.parse(localStorage.getItem(KHOA) || '[]'); } catch { return []; }
};

/** Lưu, chép, chia sẻ một bản kinh. */
export default function NutKinh({ id, ten, loi }: { id: string; ten: string; loi: string }) {
  const [daLuu, setDaLuu] = useState(false);
  const [bao, setBao] = useState('');

  // Kinh đã lưu chỉ có ở máy người xem
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setDaLuu(docKinhDaLuu().includes(id)), [id]);
  useEffect(() => {
    if (!bao) return;
    const hen = setTimeout(() => setBao(''), 2500);
    return () => clearTimeout(hen);
  }, [bao]);

  const luu = () => {
    const cu = docKinhDaLuu().filter((x) => x !== id);
    try { localStorage.setItem(KHOA, JSON.stringify(daLuu ? cu : [...cu, id])); } catch { return setBao('Máy này không cho lưu'); }
    setDaLuu(!daLuu);
    setBao(daLuu ? 'Đã bỏ lưu' : 'Đã lưu, xem lại ở trang Kinh Nguyện');
  };
  const chep = () => navigator.clipboard.writeText(`${ten}\n\n${loi.replace(/###\s*|\*/g, '')}`).then(() => setBao('Đã chép lời kinh'), () => setBao('Không chép được'));
  const chiaSe = () => (navigator.share ? navigator.share({ title: ten, url: location.href }).catch(() => {}) : chep());

  return (
    <div className="nut-hang">
      <button type="button" aria-pressed={daLuu} onClick={luu}>{daLuu ? <BookmarkCheck size={20} /> : <Bookmark size={20} />} {daLuu ? 'Đã lưu' : 'Lưu'}</button>
      <button type="button" onClick={chep}><Copy size={20} /> Chép</button>
      <button type="button" onClick={chiaSe}><Share2 size={20} /> Chia sẻ</button>
      {bao && <div className="bao-nho" role="status">{bao}</div>}
    </div>
  );
}
