'use client';

/**
 * Khung chung cho bộ bốn trang khảo cứu.
 *
 * Mỗi trang con chỉ lo phần nội dung của mình; khung này lo phần lặp lại:
 * đường dẫn phân cấp, số chương và chân trang lật chương. Nhờ vậy bốn trang
 * đọc như bốn chương của một quyển sách chứ không phải bốn bài rời: người đọc
 * luôn biết mình đang ở chương nào và lật tiếp thì gặp gì.
 *
 * Việc nối bốn chương với nhau được làm bằng văn xuôi trong từng chương, không
 * bằng bảng biểu. Trang Tư liệu không phải một chương mà là phụ lục cuối sách.
 */

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import CoChu from '@/components/CoChu';
import { MoTranh } from '@/components/Muc';
import { ChuyenChuong, TANG, CHUONG } from './dongThoiGian';
import type { Tang } from './dongThoiGian';

export const CAC_GIAN = CHUONG.map((c) => ({
  href: TANG[c.tang].href,
  nhan: TANG[c.tang].nhan,
  ngan: TANG[c.tang].ngan,
  so: c.so,
  tang: c.tang
}));

const ANH: Record<string, { anh: string; vt?: string; ten: string }> = {
  '/gioi-thieu/giao-hoi': { anh: '/images/vatican_st_peter.jpg', ten: 'Đền thờ Thánh Phêrô, Vatican' },
  '/gioi-thieu/giao-phan': { anh: '/images/gpmt_linh_muc_doan_1961.jpg', ten: 'Linh mục đoàn Giáo phận Mỹ Tho năm 1961' },
  '/gioi-thieu/giao-xu': { anh: '/images/nhatho1.jpg', ten: 'Nhà thờ Chánh Tòa Mỹ Tho' },
  '/gioi-thieu/xu-doan': { anh: '/images/tntt2005_doan_sinh_trong_nha_tho.jpg', ten: 'Đoàn sinh trong nhà thờ năm 2005' },
  '/gioi-thieu/tu-lieu': { anh: '/images/ghvn_cuong_muc_quyen_thu.jpg', ten: 'Trang sách Khâm Định Việt Sử Thông Giám Cương Mục' }
};

/** Mục lục tự dựng từ đề mục có trong bài, nên thêm đề mục là mục lục có theo. */
function MucLuc({ bai }: { bai: React.RefObject<HTMLElement | null> }) {
  const [muc, setMuc] = useState<{ id: string; ten: string; con: boolean }[]>([]);
  const [dang, setDang] = useState('');
  const [mo, setMo] = useState(false);

  useEffect(() => {
    const cac = [...(bai.current?.querySelectorAll<HTMLElement>('h2, h3') ?? [])];
    const coCap = cac.filter((e) => e.tagName === 'H2').length > 1;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMuc(cac.map((e, i) => {
      e.id ||= `muc-${i + 1}`;
      return { id: e.id, ten: e.textContent?.trim() ?? '', con: coCap && e.tagName === 'H3' };
    }));
    const xem = () => setDang((cac.filter((e) => e.getBoundingClientRect().top < 130).at(-1) ?? cac[0])?.id ?? '');
    xem();
    addEventListener('scroll', xem, { passive: true });
    return () => removeEventListener('scroll', xem);
  }, [bai]);

  if (muc.length === 1) return null;
  return (
    <nav className="muc-luc" aria-label="Mục lục">
      <button type="button" aria-expanded={mo} onClick={() => setMo(!mo)}>
        <span>{muc.find((m) => m.id === dang)?.ten ?? 'Mục lục'}</span> <ChevronDown size={24} aria-hidden="true" />
      </button>
      <ol>
        {muc.map((m) => (
          <li key={m.id} className={m.con ? 'con' : undefined}>
            <a href={`#${m.id}`} aria-current={dang === m.id ? 'location' : undefined} onClick={() => setMo(false)}>{m.ten}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export default function KhungTrang({
  tieuDe,
  phuDe,
  duongDan,
  children
}: {
  tieuDe: string;
  phuDe: string;
  duongDan: string;
  children: React.ReactNode;
}) {
  const chuong = CAC_GIAN.find((g) => g.href === duongDan);
  const bai = useRef<HTMLElement>(null);
  // Trên điện thoại dải chương dài hơn màn hình: kéo tới chương đang đọc
  useEffect(() => {
    const a = document.querySelector<HTMLElement>('.chuong-nav [aria-current]');
    if (a?.parentElement) a.parentElement.scrollLeft = a.offsetLeft - 40;
  }, []);
  const tang: Tang | null = chuong ? chuong.tang : null;

  return (
    <div style={{ backgroundColor: 'var(--background)', color: 'var(--color-dark)', minHeight: '100vh', paddingBottom: '80px' }}>
      <nav className="chuong-nav" aria-label="Bốn chương của bản nghiên cứu">
        <div>
          {[...CAC_GIAN, { href: '/gioi-thieu/tu-lieu', nhan: 'Tư liệu' }].map((g) => (
            <Link key={g.href} href={g.href} aria-current={g.href === duongDan ? 'page' : undefined}>{g.nhan}</Link>
          ))}
        </div>
      </nav>

      <div className="khao-cuu">
        <MoTranh {...ANH[duongDan]}>
          {chuong && <p>Chương {chuong.so}</p>}
          <h1>{tieuDe}</h1>
          <CoChu />
        </MoTranh>

        <MucLuc bai={bai} />

        <article ref={bai} className="main-layout">
          <p className="loi-dan">{phuDe.replace(/^Chương [IV]+[.,] /, '').replace(/^./, (c) => c.toUpperCase())}</p>

          {children}

          {tang && <ChuyenChuong tang={tang} />}

          <p style={{ fontSize: '0.78rem', color: 'var(--color-subtle)', lineHeight: 1.7, marginTop: '28px', paddingTop: '14px', borderTop: '1px solid var(--color-border-subtle)' }}>
            Nguồn tra cứu của toàn bộ bản khảo cứu — kèm mã hồ sơ lưu trữ và cả những chỗ đã tìm mà không thấy — được ghi
            chi tiết ở <Link href="/gioi-thieu/tu-lieu" style={{ color: 'var(--color-red)', fontWeight: 700 }}>trang Tư liệu tham khảo</Link>.
          </p>
        </article>
      </div>
    </div>
  );
}
