import { trang, LdBai } from '@/lib/seo';
import { tuKhoa } from '@/lib/tuKhoa';

const TRANG = {
  duong: '/gioi-thieu/giao-hoi',
  ten: 'Giáo hội Hoàn vũ: Tòa Thánh Vatican và 267 vị Giáo hoàng',
  moTa: 'Tòa Thánh Vatican, Đền thờ Thánh Phêrô, tiểu sử Đức Thánh Cha Lêô XIV và danh sách đầy đủ 267 vị Giáo hoàng từ Thánh Phêrô đến nay.',
  anh: '/images/vatican_st_peter.jpg'
};

export const metadata = trang({ ...TRANG, tuKhoa: tuKhoa('giaoHoi'), loai: 'article' });

export default function Layout({ children }: { children: React.ReactNode }) {
  return <><LdBai {...TRANG} ngan="Giáo hội Hoàn vũ" />{children}</>;
}
