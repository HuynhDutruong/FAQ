'use client';
import React, { useState, useCallback } from 'react';
import Link from 'next/link';
import { Check, Navigation, Share2 } from 'lucide-react';
import { MassTime } from '@/lib/massTimes';
import { dioceseLabel } from '@/lib/dioceses';
import MassTimeFeedbackModal from '@/components/MassTimeFeedbackModal';
import { DauMuc } from '@/components/Muc';
import { duongDi, KhoiGioLe, useBayGio } from '@/components/GioLe';
import { lichGop } from '@/lib/lichLe';

export default function ChurchDetailView({ item }: { item: MassTime }) {
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const luc = useBayGio();
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast(null);
    }, 2800);
  }, []);

  const handleShare = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : `https://chanhtoa.tnttgiaophanmytho.online/gio-le/${item.id}`;
    const text = `${item.parish} - ${item.diocese ? dioceseLabel(item.diocese) : ''}
Địa chỉ: ${item.address || 'Đang cập nhật'}
${lichGop(item).map((h) => `${h.ten}: ${h.gio.join(', ') || 'chưa có giờ'}`).join('\n')}

Tra cứu giờ lễ tại: ${shareUrl}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Giờ Lễ ${item.parish}`,
          text: text,
          url: shareUrl
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Đã sao chép liên kết vào bộ nhớ tạm!');
    } catch {
      showToast('Không thể sao chép liên kết.');
    }
  };

  return (
    <main className="trang-muc">
      {toast && <div className="bao-nho" role="status"><Check size={18} /> {toast}</div>}

      <DauMuc ten={item.parish} mo={[item.diocese && dioceseLabel(item.diocese), item.deanery && `hạt ${item.deanery}`].filter(Boolean).join(', ')}>
        <button type="button" onClick={handleShare}><Share2 size={20} /> Chia sẻ</button>
      </DauMuc>

      <KhoiGioLe nha={item} luc={luc} dau={<p>{item.address || 'Chưa có địa chỉ'}</p>}>
        <a href={duongDi(item)} target="_blank" rel="noopener noreferrer"><Navigation size={20} /> Chỉ đường</a>
        <button type="button" onClick={() => setFeedbackOpen(true)}>Báo sai giờ</button>
      </KhoiGioLe>

      <iframe
        className="ban-do"
        title={`Bản đồ ${item.parish}`}
        src={`https://maps.google.com/maps?hl=vi&z=16&output=embed&q=${encodeURIComponent(item.lat && item.lng ? `${item.lat},${item.lng}` : `${item.parish}, ${item.address || item.diocese}`)}`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />

      <Link href="/gio-le" className="bai-them">Tìm nhà thờ khác</Link>

      {/* Edit / Feedback Modal */}
      {feedbackOpen && (
        <MassTimeFeedbackModal
          isOpen={feedbackOpen}
          onClose={() => setFeedbackOpen(false)}
          targetParish={item}
          defaultDiocese={item.diocese}
        />
      )}
    </main>
  );
}
