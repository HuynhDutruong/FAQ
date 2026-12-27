'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { ChevronDown, Share2, Check, MessageCircleQuestion } from 'lucide-react';
import { FAITH_FAQS, FAITH_CATEGORIES, FaithFAQ } from '@/lib/faithFAQs';
import { removeAccents } from '@/lib/textUtils';
import Modal from '@/components/Modal';
import FAQForm from '@/components/FAQForm';
import Rating from '@/components/Rating';
import { DauMuc, NutLoc, OTim } from '@/components/Muc';

type Step = 'form' | 'rating' | 'success';

export default function VanDapPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [step, setStep] = useState<Step>('form');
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

  // Filter FAQs based on search and category
  const filteredFAQs = useMemo(() => {
    let list = FAITH_FAQS;
    if (selectedCategory !== 'all') {
      list = list.filter(f => f.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = removeAccents(searchQuery.trim());
      list = list.filter(
        f => removeAccents(f.question).includes(q) ||
        removeAccents(f.shortAnswer).includes(q) ||
        f.tags.some(tag => removeAccents(tag).includes(q)) ||
        (f.reference && removeAccents(f.reference).includes(q))
      );
    }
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

      <DauMuc ten="Vấn Đáp" mo="Trả lời theo Sách Giáo Lý Hội Thánh Công Giáo.">
        <button type="button" onClick={guiCauHoi}><MessageCircleQuestion size={20} /> Gửi câu hỏi</button>
      </DauMuc>

      <div className="thanh-loc">
        <OTim nhan="Tìm câu hỏi, ví dụ: rước lễ" giaTri={searchQuery} doi={setSearchQuery} />
        <NutLoc nhan="Chủ đề" cac={[...FAITH_CATEGORIES]} chon={selectedCategory} doi={setSelectedCategory} />
      </div>

      {filteredFAQs.length === 0 ? (
        <div className="muc-trong">
          <p>Chưa có câu hỏi nào khớp.</p>
          <button type="button" onClick={guiCauHoi}>Gửi câu hỏi của bạn</button>
        </div>
      ) : (
        <div className="ds-mo">
          {/* details cùng name: mở câu này thì câu kia tự đóng; nội dung vẫn nằm trong trang cho máy tìm kiếm đọc */}
          {filteredFAQs.map((faq) => (
            <details key={faq.id} name="van-dap">
              <summary>
                <h2>{faq.question}</h2>
                <ChevronDown size={24} aria-hidden="true" />
              </summary>
              <div className="ds-mo-than">
                <p className="tra-loi">{faq.shortAnswer}</p>
                {!!faq.detailedAnswer?.length && <ul>{faq.detailedAnswer.map((d, i) => <li key={i}>{d}</li>)}</ul>}
                {faq.reference && <p className="nguon">{faq.reference}</p>}
                <div className="nut-hang">
                  <button type="button" onClick={() => handleShareFAQ(faq)}><Share2 size={18} /> Chia sẻ</button>
                </div>
              </div>
            </details>
          ))}
        </div>
      )}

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
