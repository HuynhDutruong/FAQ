'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChiRho, Den117, LaTuDao } from '@/components/HoaTiet';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { useChanhToaMassTimes } from '@/lib/useChanhToaMassTimes';

const CHU = {
  vi: {
    ten: 'Các Thánh Tử Đạo Việt Nam',
    loi: 'Máu các vị tử đạo là hạt giống trổ sinh người Kitô hữu.',
    nguon: 'Tertullianô, Hộ giáo, khoảng năm 197',
    homNay: 'Thánh lễ hôm nay', ngayMai: 'Thánh lễ ngày mai', tim: 'Tìm nhà thờ gần bạn',
    den: '117 ngọn đèn cho 117 vị Thánh Tử Đạo Việt Nam, tuyên thánh ngày 19/06/1988, mừng lễ ngày 24/11'
  },
  en: {
    ten: 'The Vietnamese Martyrs',
    loi: 'The blood of the martyrs is the seed of Christians.',
    nguon: 'Tertullian, Apology, about the year 197',
    homNay: 'Mass today', ngayMai: 'Mass tomorrow', tim: 'Find a church near you',
    den: '117 lamps for the 117 Vietnamese Martyrs, canonized on 19 June 1988, feast day 24 November'
  },
  zh: {
    ten: '越南殉道圣人',
    loi: '殉道者的鲜血，是基督徒的种子。',
    nguon: '戴尔都良《护教篇》，约公元197年',
    homNay: '今日弥撒', ngayMai: '明日弥撒', tim: '查找附近的圣堂',
    den: '117盏灯，纪念117位越南殉道圣人，1988年6月19日列圣品，庆日11月24日'
  }
};

/** Mở đầu trang chủ: lời Tertullianô, giờ lễ hôm nay và 117 ngọn đèn. */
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
      <LaTuDao className="mo-dau-la trai" />
      <LaTuDao className="mo-dau-la phai" />
      <div className="mo-dau-khung">
        <figure className="mo-dau-loi">
          <ChiRho className="mo-dau-dau" />
          <div>
            <blockquote>{c.loi}</blockquote>
            <figcaption>{c.nguon}</figcaption>
          </div>
        </figure>
        <div className="mo-dau-le">
          <h2>{hetLe ? c.ngayMai : c.homNay}</h2>
          <ul>
            {cacGio.map((g) => (
              <li key={g} className={g === sapToi ? 'sap-toi' : luc && !hetLe && g < bayGio ? 'da-qua' : undefined}>{g}</li>
            ))}
          </ul>
          <Link href="/gio-le">{c.tim}</Link>
        </div>
      </div>
      <Den117 className="mo-dau-den" />
      <p className="mo-dau-chu">{c.den}</p>
    </section>
  );
}
