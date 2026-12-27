'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChiRho, LaTuDao } from '@/components/HoaTiet';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { useChanhToaMassTimes } from '@/lib/useChanhToaMassTimes';

const CHU = {
  vi: {
    ten: 'Các Thánh Tử Đạo Việt Nam',
    loi: 'Máu các vị tử đạo là hạt giống trổ sinh người Kitô hữu.',
    nguon: 'Tertullianô, Hộ giáo, khoảng năm 197',
    homNay: 'Thánh lễ hôm nay', ngayMai: 'Thánh lễ ngày mai'
  },
  en: {
    ten: 'The Vietnamese Martyrs',
    loi: 'The blood of the martyrs is the seed of Christians.',
    nguon: 'Tertullian, Apology, about the year 197',
    homNay: 'Mass today', ngayMai: 'Mass tomorrow'
  },
  zh: {
    ten: '越南殉道圣人',
    loi: '殉道者的鲜血，是基督徒的种子。',
    nguon: '戴尔都良《护教篇》，约公元197年',
    homNay: '今日弥撒', ngayMai: '明日弥撒'
  }
};

/** Mở đầu trang chủ: lời Tertullianô và giờ lễ gần nhất. */
export default function MoDau() {
  const { lang } = useLanguage();
  // Các tiếng khác dùng bản tiếng Anh
  const c = CHU[lang as keyof typeof CHU] ?? CHU.en;
  const gio = useChanhToaMassTimes();
  // Chỉ biết "hôm nay" ở máy người xem: tính lúc dựng trang tĩnh sẽ lệch và làm React báo lỗi hydrate.
  const [luc, setLuc] = useState<Date | null>(null);
  useEffect(() => {
    const cap = () => setLuc(new Date());
    cap();
    const id = setInterval(cap, 60_000);
    return () => clearInterval(id);
  }, []);

  const leNgay = (thu?: number) =>
    thu === 0 ? gio.sundayMass : thu === 6 && gio.saturdayMass?.length ? gio.saturdayMass : gio.weekdayMass;
  const bayGio = luc ? `${String(luc.getHours()).padStart(2, '0')}:${String(luc.getMinutes()).padStart(2, '0')}` : '';
  const homNay = leNgay(luc?.getDay());
  // Hết lễ hôm nay thì chuyển sang giờ lễ ngày mai
  const hetLe = !!luc && !homNay.some((g) => g >= bayGio);
  const cacGio = hetLe ? leNgay((luc.getDay() + 1) % 7) : homNay;
  const sapToi = !luc ? undefined : hetLe ? cacGio[0] : cacGio.find((g) => g >= bayGio);

  return (
    <section translate="no" className="mo-dau" aria-label={c.ten}>
      <LaTuDao className="mo-dau-la" />
      <div className="mo-dau-khung">
        <ChiRho className="mo-dau-dau" />
        <figure>
          <blockquote>{c.loi}</blockquote>
          <figcaption>{c.nguon}</figcaption>
        </figure>
        <Link href="/gio-le" className="mo-dau-le">
          <span>{hetLe ? c.ngayMai : c.homNay}</span>
          {cacGio.map((g) => (
            <b key={g} className={g === sapToi ? 'sap-toi' : luc && !hetLe && g < bayGio ? 'da-qua' : undefined}>{g}</b>
          ))}
        </Link>
      </div>
    </section>
  );
}
