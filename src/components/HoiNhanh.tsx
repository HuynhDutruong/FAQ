'use client';

import Link from 'next/link';
import { hoiNhanh } from '@/lib/hoiNhanh';
import { useChanhToaMassTimes } from '@/lib/useChanhToaMassTimes';

/** Hỏi nhanh về nhà thờ Mỹ Tho, kèm dữ liệu có nhãn lấy từ đúng những câu đang hiện. */
export default function HoiNhanh() {
  const cac = hoiNhanh(useChanhToaMassTimes());
  const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: cac.map((x) => ({ '@type': 'Question', name: x.hoi, acceptedAnswer: { '@type': 'Answer', text: x.dap } })) };
  return (
    <section className="hoi-nhanh">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} suppressHydrationWarning />
      <h2>Hỏi nhanh về nhà thờ Mỹ Tho</h2>
      <div>{cac.map((x) => <details key={x.hoi}><summary>{x.hoi}</summary><p>{x.dap}</p>{x.xem && <Link href={x.xem[1]}>{x.xem[0]}</Link>}</details>)}</div>
    </section>
  );
}
