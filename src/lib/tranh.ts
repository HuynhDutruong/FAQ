/** Tranh cổ thuộc phạm vi công cộng (Wikimedia Commons, kiểm giấy phép 27/12/2026). vt: chỗ giữ lại khi cắt ảnh. */
export const TRANH = {
  'hang-ngay': { anh: '/images/tranh/hang-ngay.jpg', vt: '50% 40%', ten: 'Kinh Truyền Tin. Jean-François Millet' },
  'duc-me': { anh: '/images/tranh/duc-me.jpg', vt: '50% 30%', ten: 'Đức Trinh Nữ cầu nguyện. Sassoferrato' },
  'thanh-giuse-cac-thanh': { anh: '/images/tranh/thanh-giuse.jpg', vt: '50% 40%', ten: 'Thánh Giuse bồng Chúa Hài Đồng. Guido Reni' },
  'thanh-the-thuong-xot': { anh: '/images/tranh/thanh-the.jpg', vt: '50% 30%', ten: 'Bữa Tiệc Ly. Juan de Juanes' },
  'dang-thanh-gia': { anh: '/images/tranh/thanh-gia.jpg', vt: '50% 14%', ten: 'Chúa chịu đóng đinh. Diego Velázquez' },
  'giao-ly-dieu-ran': { anh: '/images/bible/ten_commandments.jpg', vt: '50% 20%', ten: 'Môsê với Mười Điều Răn. Rembrandt' },
  'gia-dinh-linh-hon': { anh: '/images/tranh/gia-dinh.jpg', vt: '60% 30%', ten: 'Thánh Gia với chú chim nhỏ. Murillo' },
  'ngam-5-su-vui': { anh: '/images/tranh/su-vui.jpg', vt: '40% 50%', ten: 'Các mục đồng thờ lạy. Murillo' },
  'ngam-5-su-sang': { anh: '/images/tranh/su-sang.jpg', vt: '50% 8%', ten: 'Chúa biến hình. Raphael' },
  'ngam-5-su-thuong': { anh: '/images/tranh/su-thuong.jpg', vt: '50% 25%', ten: 'Chúa vác Thánh Giá. El Greco' },
  'ngam-5-su-mung': { anh: '/images/tranh/su-mung.jpg', vt: '50% 18%', ten: 'Chúa sống lại. Carl Bloch' },
  'giao-ly': { anh: '/images/tranh/giao-ly.jpg', vt: '50% 55%', ten: 'Tranh luận về Thánh Thể. Raphael' },
  'bi-tich': { anh: '/images/tranh/bi-tich.jpg', vt: '50% 78%', ten: 'Bảy Bí Tích. Rogier van der Weyden' },
  'phung-vu': { anh: '/images/nhatho2.jpg', vt: '50% 50%', ten: 'Cung thánh Nhà thờ Chánh Tòa Mỹ Tho' },
  'luan-ly': { anh: '/images/tranh/luan-ly.jpg', vt: '20% 38%', ten: 'Người con hoang đàng trở về. Rembrandt' },
  'hon-nhan': { anh: '/images/tranh/hon-nhan.jpg', vt: '50% 78%', ten: 'Lễ cưới Đức Trinh Nữ. Raphael' },
  'cau-nguyen': { anh: '/images/tranh/cau-nguyen.jpg', vt: '50% 40%', ten: 'Chúa cầu nguyện trong vườn Cây Dầu. Heinrich Hofmann' },
  'gioi-tre': { anh: '/images/tranh/gioi-tre.jpg', vt: '50% 20%', ten: 'Chúa Giêsu và người thanh niên giàu có. Heinrich Hofmann' }
} as const;
export type TenTranh = keyof typeof TRANH;
