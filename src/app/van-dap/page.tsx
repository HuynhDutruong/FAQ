'use client';

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { ChevronDown, Share2, Check, MessageCircleQuestion } from 'lucide-react';
import { FAITH_FAQS, FAITH_CATEGORIES, FaithFAQ } from '@/lib/faithFAQs';
import { removeAccents } from '@/lib/textUtils';
import Modal from '@/components/Modal';
import FAQForm from '@/components/FAQForm';
import Rating from '@/components/Rating';
import { MoTranh, OTim } from '@/components/Muc';
import { TRANH } from '@/lib/tranh';

type ChuDe = FaithFAQ['category'];
const CHU_DE = FAITH_CATEGORIES.filter((c) => FAITH_FAQS.some((f) => f.category === c.id)).map((c) => ({
  id: c.id as ChuDe,
  ten: c.label,
  so: FAITH_FAQS.filter((f) => f.category === c.id).length
}));

type Step = 'form' | 'rating' | 'success';

export default function VanDapPage() {
  const [selectedCategory, setSelectedCategory] = useState<ChuDe>('giao-ly');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [step, setStep] = useState<Step>('form');
  const [moId, setMoId] = useState<string | null>(null);
  const [homNay, setHomNay] = useState<FaithFAQ>(FAITH_FAQS[0]);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }, []);

  const handleShareFAQ = async (faq: FaithFAQ) => {
    const text = `📖 ${faq.question}\n\n💡 ${faq.shortAnswer}\n\n📚 Nguồn: ${faq.reference || 'Sách Giáo Lý Hội Thánh Công Giáo'}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: faq.question, text });
      } catch { /* noop */ }
    } else {
      await navigator.clipboard.writeText(text).then(() => showToast('Đã sao chép câu trả lời'));
    }
  };

  const moCau = useCallback((faq: FaithFAQ) => {
    setSearchQuery('');
    setSelectedCategory(faq.category);
    setMoId(faq.id);
    setTimeout(() => document.getElementById(faq.id)?.scrollIntoView({ block: 'start' }), 60);
  }, []);

  // Mỗi ngày một câu; địa chỉ có #ma-cau-hoi thì mở đúng câu đó
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHomNay(FAITH_FAQS[Math.floor(Date.now() / 864e5) % FAITH_FAQS.length]);
    const theoDiaChi = () => { const f = FAITH_FAQS.find((x) => x.id === location.hash.slice(1)); if (f) moCau(f); };
    theoDiaChi();
    addEventListener('hashchange', theoDiaChi);
    return () => removeEventListener('hashchange', theoDiaChi);
  }, [moCau]);

  // Filter FAQs based on search and category
  const filteredFAQs = useMemo(() => {
    let list = FAITH_FAQS;
    if (searchQuery.trim()) {
      const q = removeAccents(searchQuery.trim());
      list = list.filter(
        f => removeAccents(f.question).includes(q) ||
        removeAccents(f.shortAnswer).includes(q) ||
        f.tags.some(tag => removeAccents(tag).includes(q)) ||
        (f.reference && removeAccents(f.reference).includes(q))
      );
    }
    else list = list.filter((f) => f.category === selectedCategory);
    return list;
  }, [selectedCategory, searchQuery]);

  const handleRatingSubmit = async (rating: number) => {
    try {
      await fetch('/api/danh-gia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stars: rating, comment: 'Đánh giá chuyên mục Vấn đáp' })
      });
    } catch (err) {
      console.error('Lỗi gửi đánh giá:', err);
    }
    setStep('success');
    setTimeout(() => { setModalOpen(false); setStep('form'); }, 2500);
  };

  const guiCauHoi = () => { setModalOpen(true); setStep('form'); };

  return (
    <main className="trang-muc">
      {toast && <div className="bao-nho" role="status"><Check size={18} /> {toast}</div>}

      <MoTranh {...TRANH[homNay.category]}>
        <p>Vấn đáp, câu hỏi hôm nay</p>
        <h1>{homNay.question}</h1>
        <p className="mo-tranh-dan">{homNay.shortAnswer}</p>
        <div className="man-coi-nut"><button type="button" onClick={() => moCau(homNay)}>Đọc giải đáp</button></div>
      </MoTranh>

      <OTim nhan="Tìm câu hỏi, ví dụ: rước lễ" giaTri={searchQuery} doi={setSearchQuery} />

      {!searchQuery.trim() && (
        <div className="chu-de" role="group" aria-label="Chủ đề">
          {CHU_DE.map((c) => (
            <button key={c.id} type="button" aria-pressed={selectedCategory === c.id} onClick={() => { setSelectedCategory(c.id); setMoId(null); if (innerWidth < 768) document.querySelector('.hoi-dap')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>
              <img src={TRANH[c.id].anh} alt="" style={{ objectPosition: TRANH[c.id].vt }} />
              <span><b>{c.ten}</b><small>{c.so} câu hỏi</small></span>
            </button>
          ))}
          <button type="button" className="hoi" onClick={guiCauHoi}>
            <MessageCircleQuestion size={34} aria-hidden="true" />
            <span><b>Gửi câu hỏi</b><small>Chưa thấy điều bạn tìm</small></span>
          </button>
        </div>
      )}

      {filteredFAQs.length === 0 ? (
        <div className="muc-trong">
          <p>Chưa có câu hỏi nào khớp.</p>
          <button type="button" onClick={guiCauHoi}>Gửi câu hỏi của bạn</button>
        </div>
      ) : (
        <section className="hoi-dap">
          <h2>{searchQuery.trim() ? `Tìm thấy ${filteredFAQs.length} câu hỏi` : CHU_DE.find((c) => c.id === selectedCategory)?.ten}</h2>
          {filteredFAQs.map((faq) => (
            <details key={faq.id} id={faq.id} open={moId === faq.id}>
              <summary onClick={(e) => { e.preventDefault(); setMoId(moId === faq.id ? null : faq.id); }}>
                <span><b>{faq.question}</b><span>{faq.shortAnswer}</span></span>
                <ChevronDown size={26} aria-hidden="true" />
              </summary>
              <div>
                {!!faq.detailedAnswer?.length && <ul>{faq.detailedAnswer.map((d, i) => <li key={i}>{d}</li>)}</ul>}
                {faq.reference && <p className="nguon">{faq.reference}</p>}
                <div className="nut-hang"><button type="button" onClick={() => handleShareFAQ(faq)}><Share2 size={20} /> Chia sẻ</button></div>
              </div>
            </details>
          ))}
        </section>
      )}

      <p className="muc-nguon">Trả lời theo Sách Giáo Lý Hội Thánh Công Giáo.</p>

      {/* Modal: Gửi Thắc Mắc & Đánh Giá */}
      {modalOpen && (
        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Gửi Câu Hỏi / Thắc Mắc Giáo Lý">
          {step === 'form' && (
            <FAQForm
              onSuccess={() => setStep('rating')}
            />
          )}

          {step === 'rating' && (
            <Rating
              onSubmit={handleRatingSubmit}
            />
          )}

          {step === 'success' && (
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                backgroundColor: '#10B981',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px'
              }}>
                <Check size={28} />
              </div>
              <h3 style={{ margin: '0 0 8px', fontSize: '1.2rem', fontWeight: 800, color: 'var(--color-dark)' }}>
                Đã ghi nhận câu hỏi!
              </h3>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--color-subtle)', lineHeight: 1.5 }}>
                Câu hỏi của bạn đã được gửi đến ban mục vụ để giải đáp trong thời gian sớm nhất.
              </p>
            </div>
          )}
        </Modal>
      )}
    </main>
  );
}
