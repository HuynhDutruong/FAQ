import { trang } from '@/lib/seo';
import { tuKhoa } from '@/lib/tuKhoa';

const TRANG = {
  duong: '/kinh-nguyen',
  ten: 'Kinh Công giáo và cách lần chuỗi Mân Côi, chữ to dễ đọc',
  moTa: '39 bản kinh đọc hằng ngày: Lạy Cha, Kính Mừng, Tin Kính, chuỗi Mân Côi, Lòng Chúa Thương Xót, 14 Đàng Thánh Giá, kinh Các Thánh Tử Đạo Việt Nam.',
  anh: '/images/jesus_antique_banner.jpg'
};

export const metadata = trang({ ...TRANG, tuKhoa: tuKhoa('kinhNguyen') });

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
