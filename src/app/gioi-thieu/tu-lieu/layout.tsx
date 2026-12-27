import { trang, LdBai } from '@/lib/seo';
import { tuKhoa } from '@/lib/tuKhoa';

const TRANG = {
  duong: '/gioi-thieu/tu-lieu',
  ten: 'Tư liệu lịch sử Giáo xứ Chánh Tòa Mỹ Tho',
  moTa: 'Nguồn của bản khảo cứu lịch sử nhà thờ Mỹ Tho: văn khố Hội Thừa Sai Paris, Les Missions Catholiques, Công báo Tòa Thánh, tài liệu Giáo phận Mỹ Tho.',
  anh: '/images/ghvn_cuong_muc_quyen_thu.jpg'
};

export const metadata = trang({ ...TRANG, tuKhoa: tuKhoa('tuLieu'), loai: 'article' });

export default function Layout({ children }: { children: React.ReactNode }) {
  return <><LdBai {...TRANG} ngan="Tư liệu" />{children}</>;
}
