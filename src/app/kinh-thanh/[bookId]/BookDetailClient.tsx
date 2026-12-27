'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Share2 } from 'lucide-react';
import { BibleBookInfo } from '@/lib/bible/types';
import { BibleArtwork } from '@/lib/bible/bibleArtworks';
import { CatholicBookIntro } from '@/lib/bible/bibleIntroductions';
import BibleCardShareModal from '@/components/BibleCardShareModal';
import { DauMuc } from '@/components/Muc';

interface Props {
  book: BibleBookInfo;
  artwork: BibleArtwork;
  intro: CatholicBookIntro;
}

export default function BookDetailClient({ book, artwork, intro }: Props) {
  const [shareOpen, setShareOpen] = useState(false);

  return (
    <main className="trang-muc">
      <DauMuc ten={book.name} mo={`${book.groupLabel}, ${book.totalChapters} chương`}>
        <button type="button" onClick={() => setShareOpen(true)}><Share2 size={20} /> Chia sẻ</button>
      </DauMuc>

      <div className="mot-sach">
        <section className="chon-chuong">
          <h2>Chọn chương</h2>
          <div>
            {Array.from({ length: book.totalChapters }, (_, i) => (
              <Link key={i} href={`/kinh-thanh/${book.id}/${i + 1}`}>{i + 1}</Link>
            ))}
          </div>
        </section>
        {artwork && (
          <figure>
            <img src={artwork.imageUrl} alt={artwork.title} />
            <figcaption>{artwork.title}. {artwork.artist}{artwork.year ? `, ${artwork.year}` : ''}</figcaption>
          </figure>
        )}
      </div>

      <section className="chon-chuong">
        <blockquote>{intro.keyVerse}</blockquote>
        <h3>Bối cảnh và tác giả</h3>
        <p>{intro.authorContext}</p>
        <h3>Sứ điệp</h3>
        <p>{intro.coreMessage}</p>
        <h3>Bố cục</h3>
        <p>{intro.structure}</p>
      </section>

      <p className="muc-nguon">Bản dịch của Nhóm Phiên Dịch Các Giờ Kinh Phụng Vụ.</p>

      {/* Share Collectible Art Card Modal */}
      {artwork && (
        <BibleCardShareModal
          isOpen={shareOpen}
          onClose={() => setShareOpen(false)}
          book={book}
          artwork={artwork}
          intro={intro}
        />
      )}
    </main>
  );
}
