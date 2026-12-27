import type { MassTime } from './massTimes';

export interface HoiNhanh { hoi: string; dap: string; xem?: [string, string] }

/** Những câu người ta hay gõ tìm về nhà thờ Mỹ Tho. Trang chủ, dữ liệu có nhãn và llms.txt cùng đọc một chỗ. */
export function hoiNhanh(c: MassTime): HoiNhanh[] {
  const gio = (g?: string[]) => g?.join(', ') || 'đang cập nhật';
  return [
    { hoi: 'Giờ lễ nhà thờ Chánh Tòa Mỹ Tho là mấy giờ?', dap: `Chúa Nhật: ${gio(c.sundayMass)}. Ngày thường: ${gio(c.weekdayMass)}.${c.saturdayMass?.length ? ` Thứ Bảy: ${gio(c.saturdayMass)}.` : ''} Giờ lễ có thể đổi vào các dịp lễ lớn.`, xem: ['Xem lễ kế tiếp', `/gio-le/${c.id}`] },
    { hoi: 'Nhà thờ Mỹ Tho nằm ở đâu?', dap: `Nhà thờ Chánh Tòa Mỹ Tho, người dân quen gọi là nhà thờ lớn Mỹ Tho, ở ${c.address}.`, xem: ['Xem đường đi', `/gio-le/${c.id}`] },
    { hoi: 'Nhà thờ Mỹ Tho xây năm nào?', dap: 'Họ đạo Mỹ Tho có từ năm 1861. Ngôi nhà thờ hiện nay là ngôi thứ ba, khởi công tháng 1 năm 1906.', xem: ['Đọc lịch sử nhà thờ', '/gioi-thieu/giao-xu'] },
    { hoi: 'Khi nào có thể xưng tội ở nhà thờ Chánh Tòa Mỹ Tho?', dap: 'Trước và sau các Thánh lễ.', xem: ['Hỏi đáp về bí tích', '/van-dap'] },
    { hoi: 'Xứ Đoàn TNTT Chánh Tòa Mỹ Tho là gì?', dap: 'Là Xứ Đoàn Các Thánh Tử Đạo Việt Nam, đoàn Thiếu Nhi Thánh Thể của Giáo xứ Chánh Tòa Mỹ Tho, tái lập năm 2005.', xem: ['Giới thiệu Xứ Đoàn', '/gioi-thieu/xu-doan'] },
    { hoi: 'Tìm giờ lễ các nhà thờ khác ở Mỹ Tho, Tiền Giang ở đâu?', dap: 'Trang Giờ lễ có các giáo xứ trong Giáo phận Mỹ Tho và cả 27 giáo phận, tìm theo tên hoặc theo nhà thờ gần bạn.', xem: ['Tra giờ lễ', '/gio-le'] }
  ];
}
