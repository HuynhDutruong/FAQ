/**
 * Từ khoá theo cách giáo dân thật sự gõ tìm. Google bỏ qua thẻ keywords, nhưng
 * danh sách này còn nuôi alternateName trong dữ liệu có nhãn và nhắc ta viết đúng chữ.
 * Bản không dấu tự sinh, đừng gõ tay.
 */
import { removeAccents } from './textUtils';

/** Mọi tên người ta gọi ngôi nhà thờ này. */
export const TEN_NHA_THO = [
  'Nhà thờ Chánh Tòa Mỹ Tho', 'Nhà thờ Chính Tòa Mỹ Tho', 'Nhà thờ Mỹ Tho', 'Nhà thờ lớn Mỹ Tho', 'Nhà thờ Chánh Tòa Giáo phận Mỹ Tho',
  'Nhà thờ Đức Mẹ Vô Nhiễm Nguyên Tội Mỹ Tho', 'Giáo xứ Chánh Tòa Mỹ Tho', 'Giáo xứ Chính Tòa Mỹ Tho', 'Họ đạo Mỹ Tho', 'Họ đạo Chánh Tòa Mỹ Tho',
  'Chánh Tòa Mỹ Tho', 'Chính Tòa Mỹ Tho', 'My Tho Cathedral'
];

/** Mọi tên người ta gọi xứ đoàn. */
export const TEN_XU_DOAN = [
  'Xứ Đoàn Các Thánh Tử Đạo Việt Nam', 'Xứ Đoàn Chánh Tòa Mỹ Tho', 'Xứ Đoàn Mỹ Tho', 'Xứ Đoàn TNTT Chánh Tòa Mỹ Tho', 'TNTT Chánh Tòa Mỹ Tho',
  'Thiếu Nhi Thánh Thể Chánh Tòa Mỹ Tho', 'Đoàn Thiếu Nhi Thánh Thể Mỹ Tho', 'Xứ Đoàn Thiếu Nhi Thánh Thể Các Thánh Tử Đạo Việt Nam'
];

const CHUNG = [
  ...TEN_NHA_THO, ...TEN_XU_DOAN,
  'nhà thờ ở Mỹ Tho', 'nhà thờ Công giáo Mỹ Tho', 'nhà thờ Thiên Chúa giáo Mỹ Tho', 'nhà thờ cổ Mỹ Tho', 'nhà thờ đẹp Mỹ Tho', 'nhà thờ Tiền Giang', 'nhà thờ lớn Tiền Giang',
  'nhà thờ đường Hùng Vương Mỹ Tho', '32 Hùng Vương Mỹ Tho', 'nhà thờ gần đây', 'nhà thờ gần chợ Mỹ Tho', 'địa chỉ nhà thờ Mỹ Tho', 'đường đến nhà thờ Mỹ Tho',
  'Giáo phận Mỹ Tho', 'Tòa Giám mục Mỹ Tho', 'Giám mục Mỹ Tho', 'giáo hạt Mỹ Tho', 'giáo xứ Mỹ Tho', 'các giáo xứ Giáo phận Mỹ Tho', 'Công giáo Mỹ Tho', 'Công giáo Tiền Giang', 'đạo Công giáo Mỹ Tho', 'tin tức Giáo phận Mỹ Tho',
  'giờ lễ Mỹ Tho', 'giờ lễ nhà thờ Mỹ Tho', 'giờ lễ Chánh Tòa Mỹ Tho', 'giờ lễ Chúa Nhật Mỹ Tho', 'lễ Giáng Sinh Mỹ Tho',
  'TNTT', 'TNTT Mỹ Tho', 'TNTT Giáo phận Mỹ Tho', 'Thiếu Nhi Thánh Thể', 'Thiếu Nhi Thánh Thể Mỹ Tho', 'Phong trào Thiếu Nhi Thánh Thể Việt Nam', 'huynh trưởng Mỹ Tho', 'huynh trưởng TNTT', 'thiếu nhi Công giáo Mỹ Tho', 'giới trẻ Công giáo Mỹ Tho',
  'Các Thánh Tử Đạo Việt Nam'
];

const RIENG = {
  chu: [
    'tin tức xứ đoàn Mỹ Tho', 'tin giáo xứ Chánh Tòa Mỹ Tho', 'thông báo giáo xứ Mỹ Tho', 'sinh hoạt thiếu nhi Mỹ Tho', 'sinh hoạt xứ đoàn', 'hình ảnh nhà thờ Mỹ Tho', 'hình ảnh xứ đoàn Mỹ Tho',
    'Lời Chúa hôm nay', 'Tin Mừng hôm nay', 'bài đọc hôm nay', 'lịch phụng vụ hôm nay', 'lịch Công giáo hôm nay', 'Giáng Sinh nhà thờ Mỹ Tho', 'Tuần Thánh nhà thờ Mỹ Tho', 'trại hè TNTT Mỹ Tho', 'giáo lý thiếu nhi Mỹ Tho', 'giáo lý hôn nhân Mỹ Tho', 'giáo lý dự tòng Mỹ Tho'
  ],
  gioLe: [
    'giờ lễ', 'giờ lễ hôm nay', 'giờ lễ Chúa Nhật', 'giờ lễ ngày thường', 'giờ lễ thứ Bảy', 'giờ lễ gần đây', 'tra cứu giờ lễ', 'giờ lễ nhà thờ gần nhất', 'nhà thờ gần nhất', 'tìm nhà thờ', 'giờ giải tội', 'giờ lễ tối Chúa Nhật', 'giờ lễ sáng sớm',
    'giờ lễ Giáo phận Mỹ Tho', 'giờ lễ Tiền Giang', 'giờ lễ Long An', 'giờ lễ Đồng Tháp', 'giờ lễ Tân An', 'giờ lễ Cao Lãnh', 'giờ lễ Gò Công', 'giờ lễ Cai Lậy', 'giờ lễ Cái Bè', 'giờ lễ Chợ Gạo', 'giờ lễ Ba Giồng', 'giờ lễ Đức Hòa',
    'giờ lễ Sài Gòn', 'giờ lễ TP.HCM', 'giờ lễ Hà Nội', 'giờ lễ Huế', 'giờ lễ Đà Nẵng', 'giờ lễ Đà Lạt', 'giờ lễ Nha Trang', 'giờ lễ Cần Thơ', 'giờ lễ Vĩnh Long', 'giờ lễ Xuân Lộc', 'giờ lễ Vũng Tàu', 'giờ lễ 27 giáo phận', 'giờ lễ toàn quốc'
  ],
  gioiThieu: ['giới thiệu giáo xứ Chánh Tòa Mỹ Tho', 'giới thiệu xứ đoàn', 'lịch sử giáo xứ Mỹ Tho', 'lịch sử nhà thờ Mỹ Tho', 'lịch sử Giáo phận Mỹ Tho', 'lịch sử Công giáo miền Tây', 'lịch sử Công giáo Nam Kỳ'],
  giaoHoi: ['Tòa Thánh Vatican', 'Đức Giáo Hoàng Lêô XIV', 'danh sách các vị Giáo hoàng', '267 vị Giáo hoàng', 'Đền thờ Thánh Phêrô', 'Giáo hội Công giáo Hoàn vũ', 'Thành quốc Vatican'],
  giaoPhan: ['lịch sử Giáo phận Mỹ Tho', 'Giáo phận Mỹ Tho thành lập năm nào', 'các Giám mục Mỹ Tho', 'Đức cha Phêrô Nguyễn Văn Khảm', 'Đức cha Giuse Trần Văn Thiện', 'Đức cha Phaolô Bùi Văn Đọc', 'Giám mục Giáo phận Mỹ Tho hiện nay', 'Giáo phận Mỹ Tho gồm những tỉnh nào', 'Địa phận Tây Đàng Trong'],
  giaoXu: ['lịch sử nhà thờ Chánh Tòa Mỹ Tho', 'nhà thờ Mỹ Tho xây năm nào', 'kiến trúc nhà thờ Mỹ Tho', 'cha sở Chánh Tòa Mỹ Tho', 'các cha sở Mỹ Tho', 'nhà thờ Pháp ở Mỹ Tho', 'họ đạo Mỹ Tho 1861', 'ảnh xưa nhà thờ Mỹ Tho', 'địa điểm tham quan Mỹ Tho', 'du lịch Mỹ Tho'],
  xuDoan: ['TNTT là gì', 'Thiếu Nhi Thánh Thể là gì', 'khăn quàng TNTT', 'các ngành TNTT', 'ngành Chiên Con', 'ngành Ấu Nhi', 'ngành Thiếu Nhi', 'ngành Nghĩa Sĩ', 'ngành Hiệp Sĩ', 'tôn chỉ Thiếu Nhi Thánh Thể', 'ban điều hành xứ đoàn', 'cha tuyên úy xứ đoàn', 'đăng ký thiếu nhi thánh thể Mỹ Tho', 'huấn luyện huynh trưởng', 'dự trưởng TNTT'],
  tuLieu: ['tư liệu Giáo phận Mỹ Tho', 'tư liệu Công giáo Nam Kỳ', 'Hội Thừa Sai Paris', 'văn khố MEP', 'nghiên cứu lịch sử Công giáo Mỹ Tho'],
  kinhNguyen: ['kinh Công giáo', 'kinh nguyện Công giáo', 'kinh đọc hằng ngày', 'kinh sáng tối', 'Kinh Lạy Cha', 'Kinh Kính Mừng', 'Kinh Sáng Danh', 'Kinh Tin Kính', 'Kinh Ăn Năn Tội', 'kinh Mân Côi', 'cách lần chuỗi Mân Côi', 'chuỗi Mân Côi', 'năm sự Vui', 'năm sự Thương', 'năm sự Mừng', 'năm sự Sáng', 'chuỗi Lòng Chúa Thương Xót', '14 Đàng Thánh Giá', 'Kinh Thánh Giuse', 'kinh cầu Các Thánh Tử Đạo Việt Nam', 'kinh cầu cho người qua đời', 'kinh trước khi ăn', 'kinh chữ to'],
  vanDap: ['vấn đáp giáo lý', 'hỏi đáp Công giáo', 'giáo lý Công giáo', 'Giáo lý Hội Thánh Công giáo', 'Youcat', '7 bí tích', 'bí tích Rửa tội', 'bí tích Hòa giải', 'bí tích Thánh Thể', 'bí tích Thêm sức', 'bí tích Hôn phối', 'cách xưng tội', 'hôn nhân Công giáo', 'hôn nhân khác đạo', 'người đỡ đầu', 'thắc mắc đức tin', 'giữ chay kiêng thịt'],
  kinhThanh: ['Kinh Thánh', 'Kinh Thánh Công giáo', 'Kinh Thánh trọn bộ', 'đọc Kinh Thánh online', '73 sách Kinh Thánh', 'Cựu Ước', 'Tân Ước', 'Tin Mừng Mátthêu', 'Tin Mừng Máccô', 'Tin Mừng Luca', 'Tin Mừng Gioan', 'Thánh Vịnh', 'Sách Sáng Thế', 'Kinh Thánh KTCGKPV', 'nhân vật Kinh Thánh', 'Lời Chúa']
};

/** Từ riêng của trang đứng trước, từ chung theo sau, cuối cùng là bản gõ không dấu. */
export function tuKhoa(trang: keyof typeof RIENG | null, them: string[] = []): string[] {
  const co = [...them, ...(trang ? RIENG[trang] : []), ...CHUNG];
  return [...new Set([...co, ...co.map((x) => removeAccents(x).toLowerCase())])];
}
