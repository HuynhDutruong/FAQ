'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { PRAYERS, PRAYER_CATEGORIES, Prayer } from '@/lib/prayersData';
import { removeAccents } from '@/lib/textUtils';
import { TRANH, TenTranh } from '@/lib/tranh';
import { MoTranh, OTim } from '@/components/Muc';
import { docKinhDaLuu } from '@/components/NutKinh';

// Thứ trong tuần (0 = Chúa Nhật) đọc mùa ngắm nào
const MUA_NGAM = ([
  { id: 'ngam-5-su-vui', ten: 'Năm Sự Vui', ngay: 'Thứ Hai, Thứ Bảy', thu: [1, 6] },
  { id: 'ngam-5-su-sang', ten: 'Năm Sự Sáng', ngay: 'Thứ Năm', thu: [4] },
  { id: 'ngam-5-su-thuong', ten: 'Năm Sự Thương', ngay: 'Thứ Ba, Thứ Sáu', thu: [2, 5] },
  { id: 'ngam-5-su-mung', ten: 'Năm Sự Mừng', ngay: 'Thứ Tư, Chúa Nhật', thu: [0, 3] }
] as { id: TenTranh; ten: string; ngay: string; thu: number[] }[]).map((m) => ({
  ...m,
  // "• **Thứ nhất thì ngắm:** Đức Bà chịu thai. Ta hãy xin ... *(...)*"
  ngam: [...PRAYERS.find((p) => p.id === m.id)!.content.matchAll(/\*\*(.+?):\*\* (.+?\.) (Ta hãy xin.+?\.) \*/g)].map(([, thu, viec, xin]) => ({ thu, viec, xin }))
}));

// Kinh nào cũng được đánh dấu phổ biến nên bỏ nhóm đó; bốn mùa ngắm đã nằm ở khối Mân Côi
const NHOM = PRAYER_CATEGORIES.filter((c) => c.id !== 'popular' && c.id !== 'all').map((c) => ({
  ...c,
  kinh: PRAYERS.filter((p) => p.category === c.id && !p.id.startsWith('ngam-5-su'))
}));

const DsKinh = ({ cac }: { cac: Prayer[] }) => (
  <ul>
    {cac.map((p) => (
      <li key={p.id}><Link href={`/kinh-nguyen/${p.id}`}>{p.title}{p.latinTitle && <small lang="la">{p.latinTitle}</small>}</Link></li>
    ))}
  </ul>
);

function ManCoi() {
  const [homNay, setHomNay] = useState<number | null>(null);
  const [chon, setChon] = useState(3);
  const [hat, setHat] = useState(0); // số Kính Mừng đã đọc, 0 đến 50

  // Hôm nay thứ mấy thì chỉ máy người xem mới biết
  useEffect(() => {
    const i = MUA_NGAM.findIndex((m) => m.thu.includes(new Date().getDay()));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHomNay(i);
    setChon(i);
  }, []);

  const mua = MUA_NGAM[chon];
  const xong = hat === 50;
  const chuc = Math.min(4, Math.floor(hat / 10));
  const trongChuc = xong ? 10 : hat % 10;
  const ngam = mua.ngam[chuc];
  const doiMua = (i: number) => { setChon(i); setHat(0); };

  return (
    <div className="man-coi">
      <MoTranh {...TRANH[mua.id]}>
        <p>Chuỗi Mân Côi{homNay === chon && ' hôm nay'}</p>
        <h1>{mua.ten}</h1>
        <div className="man-coi-ngam" aria-live="polite">
          {xong ? (
            <><h2>Đã xong năm chục</h2><p>Đọc Kinh Lạy Nữ Vương để kết thúc.</p></>
          ) : (
            <><h2>{ngam.thu}: {ngam.viec}</h2><p>{ngam.xin}</p></>
          )}
        </div>
        <div className="hat" role="img" aria-label={`Chục thứ ${chuc + 1}, đã đọc ${trongChuc} Kính Mừng`}>
          {Array.from({ length: 10 }, (_, i) => <i key={i} className={i < trongChuc ? 'da-doc' : undefined} />)}
        </div>
        <p className="man-coi-nhac">
          {xong ? 'Chúc bạn một ngày bình an.' : trongChuc ? `Chục thứ ${chuc + 1}, ${trongChuc} trên 10 Kính Mừng` : hat ? 'Đọc Kinh Sáng Danh, rồi Kinh Lạy Cha cho chục mới' : 'Đọc Kinh Lạy Cha, rồi bấm sau mỗi Kính Mừng'}
        </p>
        <div className="man-coi-nut">
          {xong
            ? <button type="button" onClick={() => setHat(0)}><RotateCcw size={22} /> Lần lại từ đầu</button>
            : <button type="button" onClick={() => setHat(hat + 1)}><Plus size={24} /> Kính Mừng</button>}
          <button type="button" onClick={() => setHat(Math.max(0, hat - 1))} disabled={!hat} aria-label="Bớt một hạt"><Minus size={22} /></button>
        </div>
      </MoTranh>
      <div className="man-coi-mua" role="group" aria-label="Chọn mùa ngắm">
        {MUA_NGAM.map((m, i) => (
          <button key={m.id} type="button" aria-pressed={i === chon} onClick={() => doiMua(i)}>
            <img src={TRANH[m.id].anh} alt="" style={{ objectPosition: TRANH[m.id].vt }} />
            <span><b>{m.ten}</b><small>{i === homNay ? 'Hôm nay' : m.ngay}</small></span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function KinhNguyenPage() {
  const [tim, setTim] = useState('');
  const [daLuu, setDaLuu] = useState<Prayer[]>([]);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { const ds = docKinhDaLuu(); setDaLuu(PRAYERS.filter((p) => ds.includes(p.id))); }, []);

  const ketQua = useMemo(() => {
    const q = removeAccents(tim.trim());
    if (!q) return null;
    const co = (s?: string) => !!s && removeAccents(s).includes(q);
    const theoTen = PRAYERS.filter((p) => co(p.title) || co(p.latinTitle));
    return [...theoTen, ...PRAYERS.filter((p) => !theoTen.includes(p) && co(p.content))];
  }, [tim]);

  return (
    <main className="trang-muc">
      <ManCoi />

      <OTim nhan="Tìm kinh, ví dụ: Lạy Cha" giaTri={tim} doi={setTim} />

      {ketQua ? (
        ketQua.length ? (
          <section className="nhom-kinh ca-hang"><div><h2>Tìm thấy {ketQua.length} kinh</h2><DsKinh cac={ketQua} /></div></section>
        ) : (
          <div className="muc-trong"><p>Không có kinh nào khớp.</p><button type="button" onClick={() => setTim('')}>Xem tất cả kinh</button></div>
        )
      ) : (
        <div className="cac-nhom">
          {daLuu.length > 0 && <section className="nhom-kinh ca-hang"><div><h2>Kinh đã lưu</h2><DsKinh cac={daLuu} /></div></section>}
          {NHOM.map((n, i) => {
            const t = TRANH[n.id as TenTranh];
            return (
              <section key={n.id} className={i === 0 ? 'nhom-kinh ca-hang' : 'nhom-kinh'}>
                <img src={t.anh} alt={t.ten} loading="lazy" style={{ objectPosition: t.vt }} />
                <div><h2>{n.label}</h2><DsKinh cac={n.kinh} /></div>
              </section>
            );
          })}
        </div>
      )}

      <p className="muc-nguon">Lời kinh trích từ Sách Kinh Giáo phận và Nghi thức Phụng vụ của Hội Đồng Giám Mục Việt Nam.</p>
    </main>
  );
}
