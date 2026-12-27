import { trang } from '@/lib/seo';
import { tuKhoa } from '@/lib/tuKhoa';

const TRANG = {
  duong: '/kinh-thanh',
  ten: 'Kinh Thánh Công giáo trọn bộ 73 sách, đọc trực tuyến',
  moTa: 'Đọc Kinh Thánh Công giáo trọn bộ 73 sách Cựu Ước và Tân Ước, bản dịch Nhóm Phiên Dịch Các Giờ Kinh Phụng Vụ, kèm dẫn nhập từng sách và tranh thánh.',
  anh: '/images/bible/creation_of_adam.jpg'
};

export const metadata = trang({ ...TRANG, tuKhoa: tuKhoa('kinhThanh') });

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
