'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Heart, MessageCircle, Search } from 'lucide-react';
import PostSubmissionModal from '@/components/PostSubmissionModal';
import { baiLienQuan, coVideo, duongDan, inHoa, khop, ngayDang, ngayGan, useChuBaiViet, useNoiDung, type NoiDung } from '@/lib/baiViet';
import type { FeedPost } from '@/lib/postIntel';
import { useFacebookPosts } from '@/lib/useFacebookPosts';
import { PostThumb } from './PostMedia';

const MOI_LAN = 6;

function DongPhu({ post }: { post: FeedPost }) {
  const c = useChuBaiViet();
  return (
    <span className="bai-phu" translate="no">
      <time dateTime={post.created_time}>{ngayGan(post.created_time, c)}</time>
      {post.likesCount > 0 && <span><Heart size={13} aria-hidden /> {post.likesCount}</span>}
      {post.commentsCount > 0 && <span><MessageCircle size={13} aria-hidden /> {post.commentsCount}</span>}
    </span>
  );
}

/** Một thẻ bài: `dau` là tin lớn nhất, `the` là thẻ ảnh trên chữ dưới, `dong` là hàng ngang. */
function The({ post, noiDung, kieu }: { post: FeedPost; noiDung: NoiDung; kieu: 'dau' | 'the' | 'dong' }) {
  const c = useChuBaiViet();
  const { title, excerpt } = noiDung;
  return (
    <Link href={duongDan(post.id)} className={`bai bai-${kieu}`}>
      <div className="bai-anh"><PostThumb post={post} eager={kieu === 'dau'} tronAnh={kieu === 'dau'} /></div>
      <div className="bai-chu">
        {post.kind === 'notice' && <span className="bai-nhan" translate="no">{c.thongBao}</span>}
        <h3 className={inHoa(title) ? 'in-hoa' : undefined}>{title}</h3>
        {kieu !== 'the' && excerpt && <p>{excerpt}</p>}
        <DongPhu post={post} />
      </div>
    </Link>
  );
}

/** Năm bài mới nhất, xếp kiểu trang nhất tờ báo. */
export function TinDau() {
  const { posts, loading } = useFacebookPosts();
  const c = useChuBaiViet();
  const nam = posts.slice(0, 5);
  const lay = useNoiDung(nam);
  if (!nam.length) {
    return loading
      ? <div className="tin-dau" aria-busy="true">{[0, 1, 2, 3, 4].map(i => <div key={i} className={`skeleton bai-cho${i ? '' : ' bai-dau'}`} />)}</div>
      : <p className="bai-trong">{c.chuaCo}</p>;
  }
  return (
    <div className="tin-dau">
      {nam.map((p, i) => <The key={p.id} post={p} noiDung={lay(p)} kieu={i ? 'the' : 'dau'} />)}
    </div>
  );
}

type Loc = 'tatCa' | 'thongBao' | 'tin' | 'video';

export default function FacebookFeed() {
  const { posts } = useFacebookPosts();
  const c = useChuBaiViet();
  const [loc, setLoc] = useState<Loc>('tatCa');
  const [tu, setTu] = useState('');
  const [soBai, setSoBai] = useState(MOI_LAN);
  const [guiBai, setGuiBai] = useState(false);

  // Bài đã lên trang nhất thì không lặp lại ở các mục dưới
  const { thongBao, yeuMen, conLai } = useMemo(() => {
    const sau = posts.slice(5);
    const thongBao = sau.filter(p => p.kind === 'notice').slice(0, 4);
    const yeuMen = sau.filter(p => p.full_picture && !thongBao.includes(p)).sort((a, b) => b.likesCount - a.likesCount).slice(0, 3);
    return { thongBao, yeuMen, conLai: sau.filter(p => !thongBao.includes(p) && !yeuMen.includes(p)) };
  }, [posts]);

  const dangTim = loc !== 'tatCa' || !!tu.trim();
  const ketQua = useMemo(() => {
    // Lọc hoặc tìm thì phải xét đủ mọi bài, kể cả bài đang ở trên
    return (dangTim ? posts : conLai).filter(p =>
      (loc === 'tatCa' || (loc === 'video' ? coVideo(p) : loc === 'thongBao' ? p.kind === 'notice' : p.kind !== 'notice')) &&
      (!tu.trim() || khop(p, tu.trim()))
    );
  }, [dangTim, posts, conLai, loc, tu]);
  const hien = ketQua.slice(0, soBai);
  const lay = useNoiDung([...thongBao, ...yeuMen, ...hien]);

  if (!posts.length) return null;

  const chonLoc = (l: Loc) => { setLoc(l); setSoBai(MOI_LAN); };

  return (
    <>
      {thongBao.length > 0 && (
        <section>
          <div className="hdgm-section-head" translate="no">
            <h2 className="hdgm-section-title">{c.thongBao}</h2>
            <a href="#bai-viet" className="dai-nut" onClick={() => chonLoc('thongBao')}>{c.tatCa}</a>
          </div>
          <ul className="to-lich">
            {thongBao.map(p => {
              const [ngay, thang] = ngayDang(p.created_time).split('/');
              const { title, excerpt } = lay(p);
              return (
                <li key={p.id}>
                  <Link href={duongDan(p.id)}>
                    <time dateTime={p.created_time} translate="no"><b>{ngay}</b>/{thang}</time>
                    <div>
                      <h3 className={inHoa(title) ? 'in-hoa' : undefined}>{title}</h3>
                      {excerpt && <p>{excerpt}</p>}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {yeuMen.length > 0 && (
        <section className="yeu-men">
          <h2 translate="no">{c.yeuMen}</h2>
          <div>{yeuMen.map(p => <The key={p.id} post={p} noiDung={lay(p)} kieu="the" />)}</div>
        </section>
      )}

      <section id="bai-viet" style={{ scrollMarginTop: '130px' }}>
        <div className="hdgm-section-head" translate="no">
          <h2 className="hdgm-section-title">{c.moiBai}</h2>
          <button type="button" className="dai-nut" onClick={() => setGuiBai(true)}>{c.dongGop}</button>
        </div>
        <div className="bai-loc" translate="no">
          <label>
            <Search size={17} aria-hidden />
            <input type="search" value={tu} placeholder={c.tim} aria-label={c.tim} onChange={e => { setTu(e.target.value); setSoBai(MOI_LAN); }} />
          </label>
          <div role="group" aria-label={c.moiBai}>
            {(['tatCa', 'thongBao', 'tin', 'video'] as const).map(l => (
              <button key={l} type="button" aria-pressed={loc === l} onClick={() => chonLoc(l)}>{c[l]}</button>
            ))}
          </div>
        </div>
        <div className="bai-ds" aria-live="polite">
          {hien.map(p => <The key={p.id} post={p} noiDung={lay(p)} kieu="dong" />)}
          {!hien.length && <p className="bai-trong">{c.trong}</p>}
        </div>
        {ketQua.length > soBai && (
          <button type="button" className="bai-them" translate="no" onClick={() => setSoBai(n => n + MOI_LAN)}>
            {c.them} ({ketQua.length - soBai})
          </button>
        )}
      </section>

      <PostSubmissionModal isOpen={guiBai} onClose={() => setGuiBai(false)} />
    </>
  );
}

/** Cột "Đọc tiếp" của trang bài viết: các bài gần nội dung nhất. */
export function DocTiep({ goc }: { goc: { id: string; message: string } }) {
  const { posts } = useFacebookPosts();
  const c = useChuBaiViet();
  const gan = useMemo(() => baiLienQuan(goc, posts), [goc, posts]);
  const lay = useNoiDung(gan);
  if (!gan.length) return null;
  return (
    <aside className="doc-tiep">
      <h2 translate="no">{c.doc}</h2>
      {gan.map((p, i) => <The key={p.id} post={p} noiDung={lay(p)} kieu={i ? 'dong' : 'the'} />)}
    </aside>
  );
}

/** Bài mới hơn và bài trước đó. */
export function KeTiep({ id }: { id: string }) {
  const { posts } = useFacebookPosts();
  const c = useChuBaiViet();
  const i = posts.findIndex(p => p.id === id);
  const [cu, moi] = i < 0 ? [] : [posts[i + 1], posts[i - 1]];
  const lay = useNoiDung([cu, moi].filter(Boolean) as FeedPost[]);
  if (!cu && !moi) return null;
  return (
    <nav className="ke-tiep">
      {cu && <Link href={duongDan(cu.id)}><small translate="no">{c.cuHon}</small>{lay(cu).title}</Link>}
      {moi && <Link href={duongDan(moi.id)} className="moi"><small translate="no">{c.moiHon}</small>{lay(moi).title}</Link>}
    </nav>
  );
}
