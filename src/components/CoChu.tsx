'use client';

/** Cỡ chữ nằm ở biến CSS --co-chu; layout đọc lại lựa chọn cũ nên trang nào cũng giữ cỡ đã chọn. */
const doiCo = (d: number) => {
  const goc = document.documentElement;
  const moi = Math.min(1.6, Math.max(0.9, (parseFloat(goc.style.getPropertyValue('--co-chu')) || 1) + d));
  goc.style.setProperty('--co-chu', moi.toFixed(1));
  try { localStorage.setItem('co-chu', moi.toFixed(1)); } catch { /* chế độ riêng tư */ }
};

export default function CoChu({ nhan = 'Cỡ chữ' }: { nhan?: string }) {
  return (
    <span role="group" aria-label={nhan} className="co-chu">
      <button type="button" onClick={() => doiCo(-0.1)} aria-label={`${nhan} −`}>A−</button>
      <button type="button" onClick={() => doiCo(0.1)} aria-label={`${nhan} +`}>A+</button>
    </span>
  );
}
