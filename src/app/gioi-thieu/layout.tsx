import { trang } from '@/lib/seo';
import { tuKhoa } from '@/lib/tuKhoa';

const TRANG = {
  duong: '/gioi-thieu',
  ten: 'Giới thiệu Xứ Đoàn và Giáo xứ Chánh Tòa Mỹ Tho',
  moTa: 'Xứ Đoàn Các Thánh Tử Đạo Việt Nam và Giáo xứ Chánh Tòa Mỹ Tho: lịch sử nhà thờ từ năm 1861, Giáo phận Mỹ Tho, Thiếu Nhi Thánh Thể và Giáo hội Hoàn vũ.',
  anh: '/images/nhatho1.jpg'
};

export const metadata = trang({ ...TRANG, tuKhoa: tuKhoa('gioiThieu') });

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
