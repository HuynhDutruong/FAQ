import { trang, LdBai } from '@/lib/seo';
import { tuKhoa } from '@/lib/tuKhoa';

const TRANG = {
  duong: '/gioi-thieu/xu-doan',
  ten: 'Xứ Đoàn TNTT Các Thánh Tử Đạo Việt Nam, Chánh Tòa Mỹ Tho',
  moTa: 'Xứ Đoàn Thiếu Nhi Thánh Thể Chánh Tòa Mỹ Tho: tôn chỉ TNTT, khăn quàng các ngành, cha tuyên úy, ban điều hành và ngày tái lập năm 2005.',
  anh: '/images/tntt2005_doan_sinh_trong_nha_tho.jpg'
};

export const metadata = trang({ ...TRANG, tuKhoa: tuKhoa('xuDoan'), loai: 'article' });

export default function Layout({ children }: { children: React.ReactNode }) {
  return <><LdBai {...TRANG} ngan="Xứ Đoàn" />{children}</>;
}
