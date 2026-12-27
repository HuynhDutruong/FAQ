import { Search, X } from 'lucide-react';

/** Đầu mỗi mục: tên lớn, một dòng giải thích, bên phải là việc hay làm nhất. */
export function DauMuc({ ten, mo, children }: { ten: string; mo?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="dau-muc">
      <div>
        <h1>{ten}</h1>
        {mo && <p>{mo}</p>}
      </div>
      {children && <div className="dau-muc-nut">{children}</div>}
    </header>
  );
}

export function OTim({ nhan, giaTri, doi }: { nhan: string; giaTri: string; doi: (v: string) => void }) {
  return (
    <label className="o-tim">
      <Search size={20} aria-hidden="true" />
      <input type="search" value={giaTri} onChange={(e) => doi(e.target.value)} placeholder={nhan} aria-label={nhan} />
      {giaTri && <button type="button" onClick={() => doi('')} aria-label="Xóa chữ đang tìm"><X size={20} /></button>}
    </label>
  );
}

export function NutLoc<T extends string>({ cac, chon, doi, nhan }: { cac: { id: T; label: string }[]; chon: T; doi: (id: T) => void; nhan: string }) {
  return (
    <div className="nut-loc" role="group" aria-label={nhan}>
      {cac.map((c) => (
        <button key={c.id} type="button" aria-pressed={chon === c.id} onClick={() => doi(c.id)}>{c.label}</button>
      ))}
    </div>
  );
}

/** Khối mở đầu: tranh lớn bên trái, bảng đỏ bên phải. */
export function MoTranh({ anh, vt = '50% 50%', ten, children }: { anh: string; vt?: string; ten: string; children: React.ReactNode }) {
  return (
    <section className="mo-tranh">
      <img src={anh} alt={ten} fetchPriority="high" style={{ objectPosition: vt }} />
      <div>{children}</div>
    </section>
  );
}
