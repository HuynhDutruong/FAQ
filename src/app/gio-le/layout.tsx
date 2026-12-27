import { trang } from '@/lib/seo';
import { tuKhoa } from '@/lib/tuKhoa';

const TRANG = {
  duong: '/gio-le',
  ten: 'Giờ lễ nhà thờ Mỹ Tho và 27 giáo phận, nhà thờ gần bạn',
  moTa: 'Giờ lễ nhà thờ Chánh Tòa Mỹ Tho, các giáo xứ Giáo phận Mỹ Tho và hơn 3.300 nhà thờ cả nước. Tìm nhà thờ gần nhất, xem lễ kế tiếp và đường đi.',
  anh: '/images/nhatho1.jpg'
};

export const metadata = trang({ ...TRANG, tuKhoa: tuKhoa('gioLe') });

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
