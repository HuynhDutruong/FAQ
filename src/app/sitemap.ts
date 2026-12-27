import { MetadataRoute } from 'next';
import { GET as layBai } from '@/app/api/facebook/posts/route';
import { PRAYERS } from '@/lib/prayersData';
import { BIBLE_BOOKS } from '@/lib/bible';
import { getParishIdIndex } from '@/lib/massTimes';

const BASE_URL = 'https://chanhtoa.tnttgiaophanmytho.online';

// Sitemap dựng lại mỗi ngày và chỉ tốn ĐÚNG 1 lượt đọc Firestore nhờ đọc
// document chỉ mục massTimesMeta/parishIndex.
//
// Bản trước quét toàn bộ 27 giáo phận bằng getByDiocese, tức ~3.300 lượt đọc
// MỖI LẦN dựng lại. Vì sitemap dựng lại ở mọi lần build chứ không phải mỗi
// ngày, chỉ vài chục lần build là hết hạn mức 50.000 lượt/ngày của gói Spark
// và toàn bộ tính năng dùng Firestore ngừng hoạt động.
export const revalidate = 86400;

/**
 * Trang chi tiết từng giáo xứ — nguồn traffic tự nhiên lớn nhất của site
 * ("giờ lễ nhà thờ X"). Lỗi Firestore không được làm hỏng cả sitemap.
 */
async function parishRoutes(): Promise<MetadataRoute.Sitemap> {
  try {
    const ids = await getParishIdIndex();
    return ids.map((id) => ({
      url: `${BASE_URL}/gio-le/${id}`,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }));
  } catch (err) {
    console.error('sitemap: không tải được danh sách giáo xứ', err);
    return [];
  }
}

/** Bài viết lấy từ Facebook, có ngày đăng thật nên khai được lastModified. */
async function baiViet(): Promise<MetadataRoute.Sitemap> {
  try {
    const { posts = [] } = await (await layBai()).json();
    return (posts as { id: string; created_time: string }[]).map((p) => ({ url: `${BASE_URL}/bai-viet/${encodeURIComponent(p.id)}`, lastModified: new Date(p.created_time), priority: 0.6 }));
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Core Static Pages
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/kinh-thanh`,
      changeFrequency: 'daily',
      priority: 0.98,
    },
    {
      url: `${BASE_URL}/gioi-thieu`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    // Bốn gian của bản khảo cứu, tách từ trang Giới thiệu để mỗi trang nhắm
    // một nhóm từ khoá riêng thay vì một trang gánh tất cả.
    ...['giao-hoi', 'giao-phan', 'giao-xu', 'xu-doan', 'tu-lieu'].map((slug) => ({
      url: `${BASE_URL}/gioi-thieu/${slug}`,
      changeFrequency: 'weekly' as const,
      priority: slug === 'tu-lieu' ? 0.7 : 0.88,
    })),
    {
      url: `${BASE_URL}/gio-le`,
      changeFrequency: 'daily',
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/kinh-nguyen`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    { url: `${BASE_URL}/kinh-thanh/nhan-vat`, changeFrequency: 'monthly', priority: 0.7 },
    {
      url: `${BASE_URL}/van-dap`,
      changeFrequency: 'weekly',
      priority: 0.85,
    }
  ];

  // 73 Bible Books Routes
  const bibleRoutes: MetadataRoute.Sitemap = BIBLE_BOOKS.flatMap(b => [b.id, `${b.id}/1`]).map(d => ({
    url: `${BASE_URL}/kinh-thanh/${d}`,
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }));

  // Trang riêng của từng bản kinh (URL tĩnh, thay cho ?id= mà Google index rất kém)
  const prayerRoutes: MetadataRoute.Sitemap = PRAYERS.map(p => ({
    url: `${BASE_URL}/kinh-nguyen/${p.id}`,
    changeFrequency: 'monthly' as const,
    priority: p.isPopular ? 0.8 : 0.7,
  }));

  return [...staticRoutes, ...bibleRoutes, ...prayerRoutes, ...(await baiViet()), ...(await parishRoutes())];
}
