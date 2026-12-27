'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { Check, ChevronLeft, ChevronRight, Clock, Copy, Heart, MessageCircle, Share2, X } from 'lucide-react';
import { DocTiep, KeTiep } from '@/components/FacebookFeed';
import { LinkButtons, playerSrc } from '@/components/PostMedia';
import { inHoa, ngayDang, sach, useChuBaiViet } from '@/lib/baiViet';
import { useClientTranslation } from '@/lib/clientTranslator';
import type { PostDetail } from '@/lib/fetchPostDetail';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { cleanUrl } from '@/lib/postIntel';

type Khoi =
  | { loai: 'tua' | 'doan' | 'trich' | 'nguon'; chu: string }
  | { loai: 'muc' | 'the'; cac: string[] };

const NGUON = /^(bài viết|hình ảnh|ảnh|nguồn|tác giả|biên tập|thực hiện|chuyển ngữ|xem thêm|nguồn tin|source|author|photo|by)\b\s*:?/i;
const GACH = /^(?:[-–—•*+▪]\s+|(?:➤|👉|✅|🔸|🔹|📌|✔|☑|🔺|♦|◆)\uFE0F?\s*)/u;
const TRICH = /^[“"«].{12,400}[”"»]?\s*[.…]?\s*(\([^)]*\d[^)]*\))?\.?$/;
const CHI_LINK = /^(?:link\s*:\s*)?https?:\/\/\S+$/i;

/** Đọc bài Facebook thô thành từng khối: tựa nhỏ, đoạn, câu trích, danh sách, nguồn, thẻ #. */
function docBai(message: string): Khoi[] {
  const ra: Khoi[] = [];
  let doan: string[] = [];
  let muc: string[] = [];
  const dong = () => {
    if (doan.length) ra.push({ loai: 'doan', chu: doan.join('\n') });
    if (muc.length) ra.push({ loai: 'muc', cac: muc });
    doan = []; muc = [];
  };
  const themKhoi = (k: Khoi) => { dong(); ra.push(k); };

  for (const tho of message.split('\n').slice(1)) {
    const goc = tho.trim();
    const chu = sach(goc);
    if (!chu) { if (!goc || !muc.length) dong(); continue; }
    if (CHI_LINK.test(chu)) { dong(); continue; } // đã có ở mục Liên kết trong bài
    const the = chu.match(/#[\p{L}\p{N}_]+/gu);
    if (the && !chu.replace(/#[\p{L}\p{N}_]+/gu, '').trim()) { themKhoi({ loai: 'the', cac: the }); continue; }
    if (GACH.test(goc)) {
      if (doan.length) dong();
      muc.push(sach(goc.replace(GACH, '')));
      continue;
    }
    if (muc.length) dong();
    if (NGUON.test(chu) && chu.length < 160) themKhoi({ loai: 'nguon', chu });
    else if (chu.length <= 120 && inHoa(chu) && !chu.endsWith('.')) themKhoi({ loai: 'tua', chu });
    else if (!doan.length && TRICH.test(chu)) themKhoi({ loai: 'trich', chu });
    else doan.push(chu);
  }
  dong();
  return ra;
}

const coLink = (chu: string): ReactNode[] =>
  chu.split(/(https?:\/\/\S+)/g).map((p, i) =>
    /^https?:\/\//.test(p) ? <a key={i} href={cleanUrl(p)} target="_blank" rel="noopener noreferrer">{p}</a> : p
  );

/** "Tên ý: nội dung" thì in đậm phần tên ý cho dễ lướt. */
function Muc({ chu }: { chu: string }) {
  const m = chu.match(/^([^:.]{3,70}):\s+([\s\S]+)$/);
  return <li>{m ? <><strong>{m[1]}:</strong> {coLink(m[2])}</> : coLink(chu)}</li>;
}

export default function ArticleDetailView({ post, postUrl }: { post: PostDetail; postUrl: string }) {
  const { lang } = useLanguage();
  const c = useChuBaiViet();
  const [daChep, setDaChep] = useState(false);
  const [anh, setAnh] = useState(0);
  const [moHet, setMoHet] = useState(false);
  const cham = useRef(0);
  const hop = useRef<HTMLDialogElement>(null);

  const { translatedText } = useClientTranslation(post.message, lang);
  const bai = translatedText || post.message;
  const tua = sach(bai.split('\n')[0] || '') || c.khongTen;
  const khoi = useMemo(() => docBai(bai), [bai]);
  const dauTien = khoi.findIndex(k => k.loai === 'doan');
  const phut = Math.max(1, Math.round(post.message.split(/\s+/).length / 200));
  const player = playerSrc(post);
  const [bia, ...album] = post.images;
  // Album dài: hiện 8 ảnh, ô cuối ghi số ảnh còn lại và bấm vào là mở hết
  const gon = !moHet && album.length > 9;
  const hienAnh = gon ? album.slice(0, 8) : album;

  // Cỡ chữ nằm ở biến CSS --co-chu (layout đọc lại lựa chọn cũ), nên bài nào cũng giữ cỡ đã chọn
  const doiCo = (d: number) => {
    const goc = document.documentElement;
    const moi = Math.min(1.6, Math.max(0.9, (parseFloat(goc.style.getPropertyValue('--co-chu')) || 1) + d));
    goc.style.setProperty('--co-chu', moi.toFixed(1));
    try { localStorage.setItem('co-chu', moi.toFixed(1)); } catch { /* chế độ riêng tư */ }
  };
  const moAnh = (i: number) => { setAnh(i); hop.current?.showModal(); };
  const doiAnh = (d: number) => setAnh(a => (a + d + post.images.length) % post.images.length);

  const chep = async () => {
    try {
      await navigator.clipboard.writeText(postUrl);
      setDaChep(true);
      setTimeout(() => setDaChep(false), 2500);
    } catch { /* trình duyệt không cho chép: người xem vẫn chép được từ thanh địa chỉ */ }
  };
  const chiaSe = () => {
    if (navigator.share) navigator.share({ title: tua, url: postUrl }).catch(() => {});
    else window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(postUrl)}`, '_blank', 'noopener,noreferrer,width=600,height=500');
  };

  return (
    <main className="trang-bai">
      <div className="tien-doc" aria-hidden="true" />
      <header className={`bai-mo${bia || player ? '' : ' khong-anh'}`}>
        {player ? (
          <div className="bai-mo-anh">
            {player.type === 'video'
              ? <video src={player.src} controls playsInline poster={bia} />
              : <iframe src={player.src.replace('autoplay=1', 'autoplay=0')} title={tua} allow="encrypted-media; picture-in-picture; web-share; fullscreen" allowFullScreen />}
          </div>
        ) : bia && (
          <button type="button" className="bai-mo-anh" onClick={() => moAnh(0)} aria-label={c.phongTo}>
            <img src={bia} alt="" fetchPriority="high" />
            {album.length > 0 && <span>{post.images.length} {c.anh}</span>}
          </button>
        )}
        <div className="bai-mo-chu">
          <nav aria-label="Breadcrumb" translate="no"><Link href="/">{c.trangChu}</Link> / <Link href="/#bai-viet">{post.kind === 'notice' ? c.thongBao : c.tin}</Link></nav>
          <h1 className={tua.length > 80 ? 'dai' : inHoa(tua) ? 'in-hoa' : undefined}>{tua}</h1>
          <p className="bai-phu" translate="no">
            <time dateTime={post.created_time}>{ngayDang(post.created_time)}</time>
            <span><Clock size={14} aria-hidden /> {phut} {c.phut}</span>
            {post.likesCount > 0 && <span><Heart size={14} aria-hidden /> {post.likesCount}</span>}
            {post.commentsCount > 0 && <span><MessageCircle size={14} aria-hidden /> {post.commentsCount}</span>}
          </p>
        </div>
      </header>

      <div className="bai-khung">
        <article>
          <div className="bai-cong-cu" translate="no">
            <button type="button" onClick={chiaSe}><Share2 size={16} aria-hidden /> {c.chiaSe}</button>
            <a href={`https://sp.zalo.me/plugins/share?url=${encodeURIComponent(postUrl)}`} target="_blank" rel="noopener noreferrer">Zalo</a>
            <button type="button" className="chep" onClick={chep} aria-label={daChep ? c.daChep : c.chep}>{daChep ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />} {daChep ? c.daChep : c.chep}</button>
            <span role="group" aria-label={c.coChu}>
              <button type="button" onClick={() => doiCo(-0.1)} aria-label={`${c.coChu} −`}>A−</button>
              <button type="button" onClick={() => doiCo(0.1)} aria-label={`${c.coChu} +`}>A+</button>
            </span>
          </div>

          <div className="bai-than">
            {khoi.map((k, i) => {
              switch (k.loai) {
                case 'tua': return <h2 key={i}>{k.chu}</h2>;
                case 'trich': return <blockquote key={i}>{coLink(k.chu)}</blockquote>;
                case 'nguon': return <p key={i} className="nguon">{coLink(k.chu)}</p>;
                case 'muc': return <ul key={i}>{k.cac.map((m, j) => <Muc key={j} chu={m} />)}</ul>;
                case 'the': return <p key={i} className="the">{k.cac.map((h, j) => <span key={j}>{h}</span>)}</p>;
                default: return <p key={i} className={i === dauTien && k.chu.length > 120 ? 'mo-dau-bai' : undefined}>{coLink(k.chu)}</p>;
              }
            })}
          </div>

          {(player ? post.images.length > 1 : album.length > 0) && (
            <section className="bai-album">
              <h2 translate="no">{c.hinh} <small>({post.images.length})</small></h2>
              <div>
                {hienAnh.map((src, i) => (
                  <button key={src} type="button" onClick={() => moAnh(i + 1)} aria-label={`${c.phongTo} ${i + 2}`}>
                    <img src={src} alt="" loading="lazy" />
                  </button>
                ))}
                {gon && (
                  <button type="button" className="con-lai" translate="no" onClick={() => setMoHet(true)}>
                    <img src={album[8]} alt="" loading="lazy" />
                    <span>+{album.length - 8}<small>{c.xemHet}</small></span>
                  </button>
                )}
              </div>
            </section>
          )}

          {post.links.length > 0 && <section className="bai-lien-ket"><h2>{c.lienKet}</h2><LinkButtons links={post.links} /></section>}

          <a className="bai-fanpage" translate="no" href={post.permalink_url} target="_blank" rel="noopener noreferrer">{c.fanpage}</a>
          <KeTiep id={post.id} />
        </article>
        <DocTiep goc={post} />
      </div>

      <dialog
        ref={hop}
        className="xem-anh"
        aria-label={c.hinh}
        onClick={e => { if (e.target === e.currentTarget) hop.current?.close(); }}
        onTouchStart={e => { cham.current = e.touches.length === 1 ? e.touches[0].clientX : NaN; }}
        onTouchEnd={e => { const d = e.changedTouches[0].clientX - cham.current; if (Math.abs(d) > 50 && (window.visualViewport?.scale ?? 1) < 1.05) doiAnh(d < 0 ? 1 : -1); }}
        onKeyDown={e => { if (e.key === 'ArrowLeft') doiAnh(-1); if (e.key === 'ArrowRight') doiAnh(1); }}
      >
        {post.images[anh] && <img src={post.images[anh]} alt="" />}
        <button type="button" className="dong" onClick={() => hop.current?.close()} aria-label={c.dong}><X size={24} /></button>
        {post.images.length > 1 && (
          <>
            <button type="button" className="truoc" onClick={() => doiAnh(-1)} aria-label={c.truoc}><ChevronLeft size={28} /></button>
            <button type="button" className="sau" onClick={() => doiAnh(1)} aria-label={c.sau}><ChevronRight size={28} /></button>
            <span>{anh + 1}/{post.images.length}</span>
          </>
        )}
      </dialog>
    </main>
  );
}
