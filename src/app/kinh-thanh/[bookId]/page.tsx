import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BIBLE_BOOKS, getBibleBookArtwork } from '@/lib/bible';
import { getCatholicBookIntro } from '@/lib/bible/bibleIntroductions';
import { gon, trang } from '@/lib/seo';
import { tuKhoa } from '@/lib/tuKhoa';
import BookDetailClient from './BookDetailClient';

interface Props {
  params: Promise<{ bookId: string }>;
}

/** 73 trang giới thiệu sách — dữ liệu tĩnh hoàn toàn, prerender hết. */
export function generateStaticParams() {
  return BIBLE_BOOKS.map((b) => ({ bookId: b.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { bookId } = await params;
  const book = BIBLE_BOOKS.find((b) => b.id === bookId);

  if (!book) {
    return {
      title: 'Không tìm thấy sách Kinh Thánh'
    };
  }

  const artwork = getBibleBookArtwork(book.id, book.group);
  const intro = getCatholicBookIntro(book.id, book.name, book.groupLabel, book.totalChapters);

  return trang({
    duong: `/kinh-thanh/${book.id}`,
    ten: `${book.name}: dẫn nhập và ${book.totalChapters} chương`,
    moTa: gon(`${book.name} trong Kinh Thánh Công giáo, ${book.totalChapters} chương, kèm dẫn nhập. "${intro.keyVerse}"`),
    anh: artwork.imageUrl,
    loai: 'article',
    tuKhoa: tuKhoa('kinhThanh', [book.name, `đọc ${book.name}`, `Kinh Thánh ${book.name}`, book.code])
  });
}

export default async function BookDetailPage({ params }: Props) {
  const { bookId } = await params;
  const book = BIBLE_BOOKS.find((b) => b.id === bookId);

  if (!book) {
    notFound();
  }

  const artwork = getBibleBookArtwork(book.id, book.group);
  const intro = getCatholicBookIntro(book.id, book.name, book.groupLabel, book.totalChapters);

  return <BookDetailClient book={book} artwork={artwork} intro={intro} />;
}
