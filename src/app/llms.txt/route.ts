import { getByDiocese, getChanhToaMassInfo } from '@/lib/massTimes';
import { BIBLE_BOOKS } from '@/lib/bible';
import { FAITH_FAQS } from '@/lib/faithFAQs';
import { PRAYERS } from '@/lib/prayersData';
import { hoiNhanh } from '@/lib/hoiNhanh';
import { GOC } from '@/lib/seo';
import { TEN_NHA_THO, TEN_XU_DOAN } from '@/lib/tuKhoa';

// Bản tóm tắt cho trợ lý hỏi đáp. Đọc khoảng 100 bản ghi giờ lễ mỗi lần dựng, nên chỉ dựng lại mỗi ngày.
export const revalidate = 86400;

export async function GET() {
  const chanhToa = await getChanhToaMassInfo();
  const xu = await getByDiocese('Mỹ Tho').catch(() => []);
  const dong = (x: string[]) => x.map((y) => `- ${y}`).join('\n');
  const than = `# Xứ Đoàn Các Thánh Tử Đạo Việt Nam, Giáo xứ Chánh Tòa Mỹ Tho

> Trang thông tin của Xứ Đoàn Thiếu Nhi Thánh Thể (TNTT) và Giáo xứ Chánh Tòa Mỹ Tho, Giáo phận Mỹ Tho, Việt Nam: giờ lễ, tin tức, lịch sử nhà thờ, kinh nguyện, Kinh Thánh và hỏi đáp giáo lý.

Nhà thờ còn được gọi là: ${TEN_NHA_THO.join(', ')}.
Xứ đoàn còn được gọi là: ${TEN_XU_DOAN.join(', ')}.

## Hỏi nhanh

${hoiNhanh(chanhToa).map((x) => `### ${x.hoi}\n${x.dap}`).join('\n\n')}

## Các trang chính

${dong([`[Giờ lễ Mỹ Tho và 27 giáo phận](${GOC}/gio-le)`, `[Giờ lễ nhà thờ Chánh Tòa Mỹ Tho](${GOC}/gio-le/${chanhToa.id})`, `[Lịch sử nhà thờ Chánh Tòa Mỹ Tho](${GOC}/gioi-thieu/giao-xu)`, `[Lịch sử Giáo phận Mỹ Tho](${GOC}/gioi-thieu/giao-phan)`, `[Xứ Đoàn và Thiếu Nhi Thánh Thể](${GOC}/gioi-thieu/xu-doan)`, `[Giáo hội Hoàn vũ và 267 vị Giáo hoàng](${GOC}/gioi-thieu/giao-hoi)`, `[Kinh nguyện và chuỗi Mân Côi](${GOC}/kinh-nguyen)`, `[Kinh Thánh trọn bộ](${GOC}/kinh-thanh)`, `[Hỏi đáp giáo lý](${GOC}/van-dap)`])}

## Giờ lễ các nhà thờ trong Giáo phận Mỹ Tho

${dong(xu.map((x) => `[${x.parish}](${GOC}/gio-le/${x.id}): Chúa Nhật ${x.sundayMass?.join(', ') || 'chưa có'}; ngày thường ${x.weekdayMass?.join(', ') || 'chưa có'}${x.address ? `; ${x.address}` : ''}`))}

## Kinh nguyện

${dong(PRAYERS.map((p) => `[${p.title}](${GOC}/kinh-nguyen/${p.id})`))}

## Hỏi đáp giáo lý

${FAITH_FAQS.map((f) => `### ${f.question}\n${f.shortAnswer} (${GOC}/van-dap#${f.id})`).join('\n\n')}

## Kinh Thánh

${dong(BIBLE_BOOKS.map((b) => `[${b.name}](${GOC}/kinh-thanh/${b.id})`))}
`;
  return new Response(than, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
