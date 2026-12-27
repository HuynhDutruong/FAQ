import { trang, LdBai } from '@/lib/seo';
import { tuKhoa } from '@/lib/tuKhoa';

const TRANG = {
  duong: '/gioi-thieu/giao-phan',
  ten: 'Lịch sử Giáo phận Mỹ Tho và năm đời Giám mục',
  moTa: 'Lịch sử Giáo phận Mỹ Tho: từ Địa phận Tây Đàng Trong, ngày thành lập 24/11/1960, năm đời Giám mục chính tòa, tới đời sống giáo phận hôm nay.',
  anh: '/images/gpmt_linh_muc_doan_1961.jpg'
};

export const metadata = trang({ ...TRANG, tuKhoa: tuKhoa('giaoPhan'), loai: 'article' });

export default function Layout({ children }: { children: React.ReactNode }) {
  return <><LdBai {...TRANG} ngan="Giáo phận Mỹ Tho" />{children}</>;
}
