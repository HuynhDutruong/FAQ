import { useEffect, useMemo, useState } from 'react';
import { translateClientBatch } from './clientTranslator';
import { useLanguage } from './i18n/LanguageContext';
import { bare, type FeedPost } from './postIntel';

/** Chữ giao diện của phần bài viết. Tiếng khác dùng bản tiếng Anh. */
const CHU = {
  vi: {
    trangChu: 'Trang chủ', thongBao: 'Thông báo', tin: 'Tin tức', tatCa: 'Tất cả', video: 'Video',
    yeuMen: 'Được quan tâm nhiều', moiBai: 'Tìm trong các bài viết', tim: 'Tìm bài viết, ví dụ: Giáng Sinh',
    dongGop: 'Gửi bài', them: 'Xem thêm bài', trong: 'Không có bài nào khớp. Hãy thử từ khác.', chuaCo: 'Chưa tải được bài viết. Hãy tải lại trang sau ít phút.',
    homNay: 'Hôm nay', homQua: 'Hôm qua', phut: 'phút đọc', doc: 'Đọc tiếp', cuHon: 'Bài trước đó', moiHon: 'Bài mới hơn',
    chep: 'Chép liên kết', daChep: 'Đã chép', chiaSe: 'Chia sẻ', fanpage: 'Xem và bình luận trên Fanpage', coChu: 'Cỡ chữ',
    phongTo: 'Phóng to ảnh', dong: 'Đóng', truoc: 'Ảnh trước', sau: 'Ảnh sau', hinh: 'Hình ảnh', anh: 'ảnh', xemHet: 'Xem tất cả', lienKet: 'Liên kết trong bài', khongTen: 'Sinh hoạt Xứ Đoàn'
  },
  en: {
    trangChu: 'Home', thongBao: 'Announcements', tin: 'News', tatCa: 'All', video: 'Video',
    yeuMen: 'Most loved', moiBai: 'Search the articles', tim: 'Search articles, e.g. Giáng Sinh',
    dongGop: 'Send a story', them: 'Show more', trong: 'No article matches. Try another word.', chuaCo: 'Articles could not be loaded. Reload the page in a few minutes.',
    homNay: 'Today', homQua: 'Yesterday', phut: 'min read', doc: 'Read next', cuHon: 'Earlier', moiHon: 'Newer',
    chep: 'Copy link', daChep: 'Copied', chiaSe: 'Share', fanpage: 'View and comment on Facebook', coChu: 'Text size',
    phongTo: 'Enlarge photo', dong: 'Close', truoc: 'Previous photo', sau: 'Next photo', hinh: 'Photos', anh: 'photos', xemHet: 'See all', lienKet: 'Links in this article', khongTen: 'Chapter activities'
  },
  zh: {
    trangChu: '首页', thongBao: '通告', tin: '消息', tatCa: '全部', video: '视频',
    yeuMen: '最受关注', moiBai: '搜索文章', tim: '搜索文章，例如 Giáng Sinh',
    dongGop: '投稿', them: '查看更多', trong: '没有符合的文章，请换个词。', chuaCo: '暂时无法载入文章，请稍后刷新页面。',
    homNay: '今天', homQua: '昨天', phut: '分钟阅读', doc: '继续阅读', cuHon: '较早文章', moiHon: '较新文章',
    chep: '复制链接', daChep: '已复制', chiaSe: '分享', fanpage: '在 Facebook 查看和评论', coChu: '字号',
    phongTo: '放大图片', dong: '关闭', truoc: '上一张', sau: '下一张', hinh: '图片', anh: '张图片', xemHet: '查看全部', lienKet: '文中链接', khongTen: '善会活动'
  }
};
export type ChuBaiViet = (typeof CHU)['vi'];

export function useChuBaiViet(): ChuBaiViet {
  const { lang } = useLanguage();
  return CHU[lang as keyof typeof CHU] ?? CHU.en;
}

export const duongDan = (id: string) => `/bai-viet/${encodeURIComponent(id)}`;

/** Bỏ biểu tượng cảm xúc và gạch trang trí, chỉ giữ chữ. */
export const sach = (s: string) =>
  s.replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\uFE0F\u200D\u20E3]/gu, '').replace(/_{3,}|-{4,}|={3,}/g, '').replace(/[ \t]+/g, ' ').trim();

/** Tựa toàn chữ in hoa thì hiển thị nhỏ hơn một chút cho dễ đọc. */
export const inHoa = (s: string) => s.length > 12 && s === s.toUpperCase() && s !== s.toLowerCase();

export interface NoiDung { title: string; excerpt: string }

export function tachBai(message: string, khongTen = 'Sinh hoạt Xứ Đoàn'): NoiDung {
  const dong = (message || '').split('\n').map(sach).filter(Boolean);
  if (!dong.length) return { title: khongTen, excerpt: '' };
  const than = dong.slice(1).filter(d => !/^(https?:\/\/\S+|(#\S+\s*)+)$/.test(d) && !/^(nguồn|link)\s*:/i.test(d)).join(' ');
  if (dong[0].length <= 150) return { title: dong[0], excerpt: than.slice(0, 220) };
  const cat = dong[0].lastIndexOf(' ', 110);
  return { title: `${dong[0].slice(0, cat)}…`, excerpt: `${dong[0].slice(cat + 1)} ${than}`.slice(0, 220) };
}

const GIO_VN = 'Asia/Ho_Chi_Minh';
/** Luôn tính theo giờ Việt Nam để máy chủ (UTC) và trình duyệt ra cùng một chữ. */
export const ngayDang = (s: string, kemGio = false) =>
  new Intl.DateTimeFormat('vi-VN', {
    timeZone: GIO_VN, day: '2-digit', month: '2-digit', year: 'numeric',
    ...(kemGio && { hour: '2-digit', minute: '2-digit' })
  }).format(new Date(s));

/** Chỉ gọi ở trình duyệt: kết quả phụ thuộc hôm nay. */
export function ngayGan(s: string, c: ChuBaiViet) {
  const ngay = ngayDang(s);
  if (ngay === ngayDang(new Date().toISOString())) return c.homNay;
  if (ngay === ngayDang(new Date(Date.now() - 864e5).toISOString())) return c.homQua;
  return ngay;
}

export const coVideo = (p: FeedPost) => !!(p.video || p.videoEmbed || p.youtube.length);
export const khop = (p: FeedPost, tu: string) => bare(tu).split(/\s+/).every(t => bare(p.message || '').includes(t));

const tuKhoa = (p: { message: string }) =>
  new Set(bare(p.message || '').slice(0, 700).match(/[a-z0-9]{4,}/g) ?? []);

/** Bài gần nội dung nhất: từ chung càng hiếm thì càng nặng điểm. */
export function baiLienQuan(goc: { id: string; message: string }, posts: FeedPost[], n = 5): FeedPost[] {
  const tap = posts.map(p => ({ p, tu: tuKhoa(p) }));
  const dem = new Map<string, number>();
  tap.forEach(({ tu }) => tu.forEach(t => dem.set(t, (dem.get(t) ?? 0) + 1)));
  const cua = tuKhoa(goc);
  return tap
    .filter(({ p }) => p.id !== goc.id && p.message)
    .map(({ p, tu }, i) => ({ p, diem: [...tu].reduce((a, t) => a + (cua.has(t) ? 1 / (dem.get(t) ?? 1) : 0), 0) / Math.sqrt(tu.size || 1) - i * 1e-4 }))
    .sort((a, b) => b.diem - a.diem)
    .slice(0, n)
    .map(x => x.p);
}

/** Tựa và trích đoạn của các bài đang hiện, tự dịch khi người xem chọn tiếng khác. */
export function useNoiDung(posts: FeedPost[]): (p: FeedPost) => NoiDung {
  const { lang } = useLanguage();
  const c = useChuBaiViet();
  const [dich, setDich] = useState<Record<string, NoiDung>>({});
  const khoa = posts.map(p => p.id).join();

  useEffect(() => {
    const can = posts.filter(p => !dich[`${p.id}_${lang}`]);
    if (lang === 'vi' || !can.length) return;
    let huy = false;
    translateClientBatch(can.map(p => { const g = tachBai(p.message); return g.excerpt ? `${g.title}\n\n${g.excerpt}` : g.title; }), lang).then(kq => {
      if (huy) return;
      setDich(cu => ({ ...cu, ...Object.fromEntries(can.map((p, i) => {
        const [title, excerpt = ''] = (kq[i] || '').split('\n\n');
        return [`${p.id}_${lang}`, title ? { title, excerpt } : tachBai(p.message)];
      })) }));
    });
    return () => { huy = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ dịch lại khi đổi bài hoặc đổi tiếng
  }, [khoa, lang]);

  return useMemo(() => p => dich[`${p.id}_${lang}`] ?? tachBai(p.message, c.khongTen), [dich, lang, c]);
}
