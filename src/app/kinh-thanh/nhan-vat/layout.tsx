import { trang } from '@/lib/seo';
import { tuKhoa } from '@/lib/tuKhoa';

const TRANG = {
  duong: '/kinh-thanh/nhan-vat',
  ten: 'Nhân vật Kinh Thánh: tiểu sử và đoạn sách nhắc tới',
  moTa: 'Tra cứu các nhân vật trong Kinh Thánh Công giáo: họ là ai, vai trò gì và đoạn Lời Chúa kể về họ.',
  anh: '/images/bible/creation_of_adam.jpg'
};

export const metadata = trang({ ...TRANG, tuKhoa: tuKhoa('kinhThanh') });

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
