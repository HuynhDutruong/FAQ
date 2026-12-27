'use client';

import { useEffect, useState } from 'react';
import type { MassTime } from '@/lib/massTimes';
import { gioTheoThu, gioVietNam, leKeTiep, THU } from '@/lib/lichLe';

/** Giờ hiện tại ở Việt Nam, null cho tới khi chạy trên máy người xem (trang tĩnh không biết hôm nay là thứ mấy). */
export function useBayGio() {
  const [luc, setLuc] = useState<Date | null>(null);
  useEffect(() => {
    const cap = () => setLuc(gioVietNam());
    cap();
    const id = setInterval(cap, 30_000);
    return () => clearInterval(id);
  }, []);
  return luc;
}

export const duongDi = (c: MassTime) =>
  c.lat && c.lng
    ? `https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${c.parish}, ${c.address || c.diocese}`)}`;

/** Khối lớn: bên trái là lễ kế tiếp, bên phải là lịch đủ bảy ngày. */
export function KhoiGioLe({ nha, luc, dau, children }: { nha: MassTime; luc: Date | null; dau: React.ReactNode; children: React.ReactNode }) {
  const toi = luc && leKeTiep(nha, luc);
  return (
    <section className="khoi-le">
      <div className="khoi-le-toi">
        {dau}
        <div className="khoi-le-gio">
          <small>Thánh lễ kế tiếp</small>
          <b>{toi ? toi.gio : '--:--'}</b>
          <span>{toi ? toi.nhan : luc ? 'Chưa có giờ lễ' : ' '}</span>
        </div>
        <div className="khoi-le-nut">{children}</div>
      </div>
      <table>
        <caption>Lịch trong tuần</caption>
        <tbody>
          {[1, 2, 3, 4, 5, 6, 0].map((thu) => {
            const gio = gioTheoThu(nha, thu);
            return (
              <tr key={thu} className={luc?.getDay() === thu ? 'nay' : undefined}>
                <th scope="row">{THU[thu]}{luc?.getDay() === thu && <small> hôm nay</small>}</th>
                <td>{gio.length ? gio.map((g) => <span key={g} className={toi?.thu === thu && toi.gio === g && toi.con < 7 * 1440 - 60 ? 'toi' : undefined}>{g}</span>) : <i>Chưa có giờ</i>}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
