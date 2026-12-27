'use client';

import { Moon, Sun } from 'lucide-react';

/** Đổi nền sáng/tối. Lần đầu theo máy (xem đoạn script trong layout), sau đó nhớ lựa chọn. */
export default function NutSangToi() {
  const doi = () => {
    const goc = document.documentElement;
    const moi = goc.dataset.theme === 'dark' ? 'light' : 'dark';
    goc.dataset.theme = moi;
    try { localStorage.setItem('giao-dien', moi); } catch { /* chế độ riêng tư */ }
  };
  return (
    <button type="button" className="nut-sang-toi" onClick={doi} aria-label="Đổi nền sáng hoặc tối">
      <Moon size={17} aria-hidden /><Sun size={17} aria-hidden />
    </button>
  );
}
