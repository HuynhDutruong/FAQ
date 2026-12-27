import { trang, LdBai } from '@/lib/seo';
import { tuKhoa } from '@/lib/tuKhoa';

const TRANG = {
  duong: '/gioi-thieu/giao-xu',
  ten: 'Lịch sử nhà thờ Chánh Tòa Mỹ Tho từ năm 1861',
  moTa: 'Nhà thờ Mỹ Tho qua ba lần xây dựng, ngôi hiện nay khởi công năm 1906; các đời cha sở Giáo xứ Chánh Tòa Mỹ Tho, ảnh xưa và giờ thánh lễ.',
  anh: '/images/nhatho1.jpg'
};

export const metadata = trang({ ...TRANG, tuKhoa: tuKhoa('giaoXu'), loai: 'article' });

export default function Layout({ children }: { children: React.ReactNode }) {
  return <><LdBai {...TRANG} ngan="Giáo xứ Chánh Tòa" />{children}</>;
}
