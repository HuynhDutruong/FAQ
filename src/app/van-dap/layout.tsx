import { GOC, trang } from '@/lib/seo';
import { tuKhoa } from '@/lib/tuKhoa';
import { FAITH_FAQS } from '@/lib/faithFAQs';

export const metadata = trang({
  duong: '/van-dap',
  ten: 'Hỏi đáp giáo lý Công giáo, 7 bí tích và hôn nhân',
  moTa: 'Trả lời ngắn, dễ hiểu các câu hỏi về giáo lý Công giáo, 7 bí tích, xưng tội, hôn nhân khác đạo, phụng vụ và luân lý, dựa trên Giáo lý Hội Thánh Công giáo.',
  anh: '/images/jesus_antique_banner.jpg',
  tuKhoa: tuKhoa('vanDap')
});

const BASE_URL = GOC;

export default function VanDapLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // FAQPage schema: đưa trọn 40 câu hỏi + câu trả lời đầy đủ vào dữ liệu có
  // cấu trúc để Google và các công cụ tìm kiếm AI đọc được nguyên vẹn.
  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${BASE_URL}/van-dap#faq`,
    name: 'Vấn Đáp Giáo Lý Hội Thánh Công Giáo',
    inLanguage: 'vi-VN',
    isPartOf: { '@id': `${BASE_URL}/#website` },
    mainEntity: FAITH_FAQS.map((faq) => ({
      '@type': 'Question',
      '@id': `${BASE_URL}/van-dap#${faq.id}`,
      name: faq.question,
      answerCount: 1,
      acceptedAnswer: {
        '@type': 'Answer',
        text: [faq.shortAnswer, ...(faq.detailedAnswer ?? [])].join(' '),
        ...(faq.reference ? { citation: faq.reference } : {})
      }
    }))
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />
      {children}
    </>
  );
}
