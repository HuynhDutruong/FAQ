'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Link from 'next/link';
import { Loader2, LocateFixed, MapPin, Navigation, PlusCircle } from 'lucide-react';
import {
  MassTime,
  Bucket,
  getByDiocese,
  getFacets,
  } from '@/lib/massTimes';
import { removeAccents } from '@/lib/textUtils';
import {
  calculateDistance,
  getNearbyDioceses,
  dioceseLabel
} from '@/lib/dioceses';
import MassTimeFeedbackModal from '@/components/MassTimeFeedbackModal';
import { DauMuc, NutLoc, OTim } from '@/components/Muc';
import { duongDi, KhoiGioLe, useBayGio } from '@/components/GioLe';
import { gioTheoThu, leKeTiep, lichGop } from '@/lib/lichLe';

const CHANH_TOA = 'mt-my-tho-chanh-toa';

const MOI_LAN = 24;
const BUOI = [
  { id: 'all', label: 'Tất cả' },
  { id: 'soon', label: 'Sắp có lễ' },
  { id: 'morning', label: 'Lễ sáng' },
  { id: 'evening', label: 'Lễ chiều, tối' }
] as const;
const CHUA_BAT = 'Chưa biết vị trí của bạn. Hãy cho phép định vị rồi bấm lại.';

function formatDistance(dist: number): string {
  if (dist < 1) {
    return `${Math.round(dist * 1000)} m`;
  }
  return `${dist.toFixed(1)} km`;
}

interface ChurchWithDistance extends MassTime {
  _distance?: number;
}

export default function GioLePage() {
  const [dioceseBuckets, setDioceseBuckets] = useState<Bucket[]>([]);
  const [allChurches, setAllChurches] = useState<ChurchWithDistance[]>([]);
  const [loading, setLoading] = useState(true);
  const [locating, setLocating] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationNotice, setLocationNotice] = useState('');
  const [activeDiocese, setActiveDiocese] = useState<string>('Mỹ Tho');

  // Filters
  const [searchTerm, setSearchTerm] = useState(() => {
    if (typeof window === 'undefined') return '';
    return new URLSearchParams(window.location.search).get('q')?.trim() ?? '';
  });
  const [timeOfDayFilter, setTimeOfDayFilter] = useState<(typeof BUOI)[number]['id']>('all');
  const luc = useBayGio();
  const [soHien, setSoHien] = useState(MOI_LAN);
  // Chỉ nhận kết quả của lượt tải mới nhất
  const luotTai = useRef(0);

  // Modals
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [selectedParishForEdit, setSelectedParishForEdit] = useState<MassTime | null>(null);

  // =========================================================================
  // 1. TẢI DỮ LIỆU NHÀ THỜ THEO DANH SÁCH GIÁO PHẬN
  // =========================================================================
  const fetchChurchesForDioceses = useCallback(
    async (dioceses: string[], userCoords?: { lat: number; lng: number } | null) => {
      const luot = ++luotTai.current;
      setLoading(true);
      setSoHien(MOI_LAN);
      try {
        const results = await Promise.all(dioceses.map((d) => getByDiocese(d)));
        if (luot !== luotTai.current) return;
        const mapById = new Map<string, ChurchWithDistance>();

        results.flat().forEach((c) => {
          if (!mapById.has(c.id)) {
            let dist = Infinity;
            if (userCoords && c.lat && c.lng) {
              dist = calculateDistance(userCoords.lat, userCoords.lng, c.lat, c.lng);
            }
            mapById.set(c.id, { ...c, _distance: dist });
          }
        });

        const list = Array.from(mapById.values());

        if (userCoords) {
          list.sort((a, b) => (a._distance ?? Infinity) - (b._distance ?? Infinity));
        }

        setAllChurches(list);
      } catch (err) {
        console.error('Lỗi tải dữ liệu giờ lễ:', err);
      } finally {
        if (luot === luotTai.current) setLoading(false);
      }
    },
    []
  );

  // =========================================================================
  // 2. TỰ ĐỘNG ĐỊNH VỊ GPS VÀ TÌM NHÀ THỜ GẦN NHẤT KHI MỞ TRANG
  // =========================================================================
  const autoDetectLocation = useCallback((tuBam: boolean) => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      if (tuBam) setLocationNotice('Máy này không hỗ trợ định vị.');
      return;
    }

    setLocating(true);
    setLocationNotice('');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const uLat = pos.coords.latitude;
        const uLng = pos.coords.longitude;
        setUserLocation({ lat: uLat, lng: uLng });

        const nearby = getNearbyDioceses(uLat, uLng, 3);
        const primaryDiocese = nearby[0]?.diocese || 'Mỹ Tho';
        setActiveDiocese(primaryDiocese);

        const dioceseNames = nearby.map((n) => n.diocese);
        setLocating(false);

        fetchChurchesForDioceses(dioceseNames, { lat: uLat, lng: uLng });
      },
      () => {
        setLocating(false);
        if (tuBam) setLocationNotice(CHUA_BAT);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 120000 }
    );
  }, [fetchChurchesForDioceses]);

  useEffect(() => {
    getFacets()
      .then((f) => setDioceseBuckets(f.dioceses))
      .catch(console.error);

    // Có danh sách ngay, không bắt chờ định vị; định vị xong thì xếp lại theo khoảng cách
    fetchChurchesForDioceses(['Mỹ Tho']);
    autoDetectLocation(false);
  }, [autoDetectLocation, fetchChurchesForDioceses]);

  // =========================================================================
  // 3. LỌC VÀ TÌM KIẾM
  // =========================================================================
  const filteredChurches = useMemo(() => {
    let list = allChurches;

    // Lọc theo từ khóa tìm kiếm
    if (searchTerm.trim()) {
      const q = removeAccents(searchTerm.trim());
      list = list.filter((c) => {
        const parishMatch = removeAccents(c.parish || '').includes(q);
        const addressMatch = removeAccents(c.address || '').includes(q);
        const deaneryMatch = removeAccents(c.deanery || '').includes(q);
        const dioceseMatch = removeAccents(c.diocese || '').includes(q);
        return parishMatch || addressMatch || deaneryMatch || dioceseMatch;
      });
    }

    if (!luc) return list;
    if (timeOfDayFilter === 'soon') {
      // Lễ hôm nay còn chưa bắt đầu, sớm nhất lên trước
      return list
        .map((c) => ({ c, con: leKeTiep(c, luc)?.con ?? Infinity }))
        .filter((x) => x.con > 0 && x.con < 1440 && (!userLocation || (x.c._distance ?? Infinity) <= 30))
        .sort((a, b) => a.con - b.con)
        .map((x) => x.c);
    }
    if (timeOfDayFilter !== 'all') {
      list = list.filter((c) => gioTheoThu(c, luc.getDay()).some((g) => (g < '12:00') === (timeOfDayFilter === 'morning')));
    }
    return list;
  }, [allChurches, searchTerm, timeOfDayFilter, luc, userLocation]);

  // Khối lớn: nhà thờ gần nhất, chưa biết vị trí thì là Chánh Tòa, không có nữa thì nhà thờ đầu danh sách
  const lon = (!userLocation && timeOfDayFilter !== 'soon' && filteredChurches.find((c) => c.id === CHANH_TOA)) || filteredChurches[0];
  const conLai = filteredChurches.filter((c) => c !== lon);

  const gopY = (nha: MassTime | null) => { setSelectedParishForEdit(nha); setFeedbackOpen(true); };

  return (
    <main className="trang-muc">
      <DauMuc ten="Giờ Lễ">
        <button type="button" onClick={() => gopY(null)}><PlusCircle size={20} /> Thêm nhà thờ</button>
      </DauMuc>

      <div className="thanh-loc">
        <OTim nhan="Tìm nhà thờ, đường, huyện" giaTri={searchTerm} doi={(v) => { setSearchTerm(v); setSoHien(MOI_LAN); }} />
        <select
          value={activeDiocese}
          aria-label="Chọn giáo phận"
          onChange={(e) => { setActiveDiocese(e.target.value); fetchChurchesForDioceses([e.target.value], userLocation); }}
        >
          {!dioceseBuckets.some((b) => b.name === activeDiocese) && <option value={activeDiocese}>{dioceseLabel(activeDiocese)}</option>}
          {dioceseBuckets.map((b) => <option key={b.name} value={b.name}>{dioceseLabel(b.name)}</option>)}
        </select>
        <button type="button" className="gan-toi" onClick={() => autoDetectLocation(true)} disabled={locating}>
          {locating ? <Loader2 size={20} className="animate-spin" /> : <LocateFixed size={20} />} Gần tôi
        </button>
        <NutLoc nhan="Buổi lễ" cac={[...BUOI]} chon={timeOfDayFilter} doi={(b) => { setTimeOfDayFilter(b); setSoHien(MOI_LAN); }} />
      </div>
      {locationNotice && <p className="muc-bao" role="status">{locationNotice}</p>}

      {loading && allChurches.length === 0 ? (
        <div className="muc-trong"><Loader2 size={32} className="animate-spin" /><p>Đang tải giờ lễ</p></div>
      ) : filteredChurches.length === 0 ? (
        <div className="muc-trong">
          <p>Không có nhà thờ nào khớp trong {dioceseLabel(activeDiocese)}.</p>
          <button type="button" onClick={() => { setSearchTerm(''); setTimeOfDayFilter('all'); }}>Xem tất cả nhà thờ</button>
        </div>
      ) : (
        <>
          <KhoiGioLe
            nha={lon}
            luc={luc}
            dau={
              <>
                <h2><Link href={`/gio-le/${lon.id}`}>{lon.parish}</Link></h2>
                <p>{[lon.address, Number.isFinite(lon._distance) && `cách bạn ${formatDistance(lon._distance!)}`].filter(Boolean).join(', ')}</p>
              </>
            }
          >
            <a href={duongDi(lon)} target="_blank" rel="noopener noreferrer"><Navigation size={20} /> Chỉ đường</a>
            <Link href={`/gio-le/${lon.id}`}>Chi tiết</Link>
          </KhoiGioLe>

          <div className="ds-nha-tho" aria-busy={loading}>
            {conLai.slice(0, soHien).map((church) => {
              const toi = luc && leKeTiep(church, luc);
              return (
                <article key={church.id}>
                  <h2><Link href={`/gio-le/${church.id}`}>{church.parish}</Link></h2>
                  <p>{church.address}</p>
                  {Number.isFinite(church._distance) && <p className="cach"><MapPin size={18} /> Cách bạn {formatDistance(church._distance!)}</p>}
                  {toi && <p className="ke-tiep-le"><b>{toi.gio}</b> <span>{toi.nhan}</span></p>}
                  <dl>
                    {lichGop(church).map((h) => (
                      <div key={h.ten} className={luc && h.cacThu.includes(luc.getDay()) ? 'nay' : undefined}>
                        <dt>{h.ten}</dt>
                        <dd>{h.gio.length ? h.gio.map((g) => <span key={g}>{g}</span>) : <i>Chưa có giờ</i>}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="nut-hang">
                    <a href={duongDi(church)} target="_blank" rel="noopener noreferrer"><Navigation size={18} /> Chỉ đường</a>
                    <button type="button" onClick={() => gopY(church)}>Báo sai giờ</button>
                  </div>
                </article>
              );
            })}
          </div>
          {conLai.length > soHien && (
            <button type="button" className="bai-them" onClick={() => setSoHien((n) => n + MOI_LAN)}>Xem thêm {Math.min(MOI_LAN, conLai.length - soHien)} nhà thờ</button>
          )}
        </>
      )}

      {/* ========================================================================= */}
      {/* 5. FEEDBACK / SỬA GIỜ LỄ MODAL */}
      {/* ========================================================================= */}
      <MassTimeFeedbackModal
        isOpen={feedbackOpen}
        onClose={() => {
          setFeedbackOpen(false);
          setSelectedParishForEdit(null);
        }}
        targetParish={selectedParishForEdit}
        defaultDiocese={activeDiocese}
      />
    </main>
  );
}
