import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getBibleBook, getBibleBookArtwork, getLiveBibleChapter, BIBLE_BOOKS } from '@/lib/bible';
import { trang } from '@/lib/seo';
import { tuKhoa } from '@/lib/tuKhoa';
import BibleReader from '@/components/BibleReader';

interface Props {
  params: Promise<{ bookId: string; chapter: string }>;
}

/** Chương 1 của 73 sách được prerender sẵn — đây là các URL nằm trong sitemap. */
export function generateStaticParams() {
  return BIBLE_BOOKS.map((b) => ({ bookId: b.id, chapter: '1' }));
}

// Nội dung Kinh Thánh gần như bất biến; cache 7 ngày trùng với TTL của fetcher.
export const revalidate = 604800;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { bookId, chapter } = await params;
  const book = getBibleBook(bookId);
  const chapterNumber = parseInt(chapter, 10) || 1;

  if (!book) {
    return { title: 'Không tìm thấy sách Kinh Thánh' };
  }

  return trang({
    duong: `/kinh-thanh/${book.id}/${chapterNumber}`,
    ten: `${book.name} chương ${chapterNumber} | Kinh Thánh Công giáo`,
    moTa: `Đọc ${book.name} chương ${chapterNumber}, Kinh Thánh Công giáo, bản dịch Nhóm Phiên Dịch Các Giờ Kinh Phụng Vụ, chữ to dễ đọc.`,
    anh: getBibleBookArtwork(book.id, book.group).imageUrl,
    loai: 'article',
    tuKhoa: tuKhoa('kinhThanh', [`${book.name} ${chapterNumber}`, `${book.name} chương ${chapterNumber}`, book.name])
  });
}

export default async function BibleChapterPage({ params }: Props) {
  const { bookId, chapter } = await params;
  const book = getBibleBook(bookId);
  const chapterNumber = parseInt(chapter, 10) || 1;

  if (!book) {
    notFound();
  }

  const chapterData = await getLiveBibleChapter(book.id, chapterNumber);
  if (!chapterData) {
    notFound();
  }

  return <BibleReader initialData={chapterData} />;
}
