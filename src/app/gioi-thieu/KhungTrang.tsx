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

import React from 'react';
import Link from 'next/link';
import { ChuyenChuong, TANG, CHUONG } from './dongThoiGian';
import type { Tang } from './dongThoiGian';

export const CAC_GIAN = CHUONG.map((c) => ({
  href: TANG[c.tang].href,
  nhan: TANG[c.tang].nhan,
  ngan: TANG[c.tang].ngan,
  so: c.so,
  tang: c.tang
}));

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

      <div className="wiki-container main-layout">
        <article style={{ flex: 1, minWidth: 0 }}>
          <header className="dau-muc">
            <div>
              {chuong && <small>Chương {chuong.so}</small>}
              <h1>{tieuDe}</h1>
            </div>
          </header>
          <p className="loi-dan">{phuDe}</p>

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
