/**
 * Họa tiết riêng của xứ đoàn, tự vẽ bằng SVG, không lấy từ trang nào:
 * lá tử đạo (chiến thắng), Chi-Rho (Đức Kitô) và 117 ngọn đèn (117 Thánh Tử Đạo Việt Nam).
 * Đều dùng currentColor nên đổi màu theo nơi đặt.
 */
const r = (n: number) => Math.round(n * 10) / 10;

/** Nhành lá tử đạo, mọc từ dưới lên và ngả sang phải. */
export function LaTuDao({ className }: { className?: string }) {
  const la = Array.from({ length: 15 }, (_, i) => {
    const t = 0.1 + i * 0.061;
    // Điểm trên cuống cong M20 156 Q28 64 92 8
    const x = (1 - t) ** 2 * 20 + 2 * (1 - t) * t * 28 + t * t * 92;
    const y = (1 - t) ** 2 * 156 + 2 * (1 - t) * t * 64 + t * t * 8;
    const huong = (Math.atan2(2 * (1 - t) * (64 - 156) + 2 * t * (8 - 64), 2 * (1 - t) * 8 + 2 * t * 64) * 180) / Math.PI;
    return { x, y, huong, dai: 46 * Math.sin(Math.PI * (0.22 + t * 0.72)) + 6 };
  });
  return (
    <svg className={className} viewBox="-24 -8 150 170" fill="currentColor" aria-hidden="true">
      <path d="M20 156Q28 64 92 8" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {la.flatMap(({ x, y, huong, dai }, i) =>
        [-1, 1].map((ben) => (
          <path
            key={`${i}${ben}`}
            transform={`translate(${r(x)} ${r(y)}) rotate(${r(huong + ben * 44)})`}
            d={`M0 0Q${r(dai * 0.45)} ${-4.6} ${r(dai)} 0Q${r(dai * 0.45)} ${4.6} 0 0Z`}
          />
        ))
      )}
    </svg>
  );
}

/** Chi-Rho: hai chữ đầu của "Khristos". */
export function ChiRho({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 80" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="square" aria-hidden="true">
      <path d="M32 76V6M32 6H40Q54 6 54 19T40 32H32M10 32L54 70M54 32L10 70" />
    </svg>
  );
}

/** Mỗi ngọn đèn là một vị thánh: 39 cột x 3 hàng = 117. */
export function Den117({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1092 120" preserveAspectRatio="none" aria-hidden="true">
      {[0, 1, 2].map((nhom) => (
        <g key={nhom} className={`den den-${nhom}`} fill="currentColor">
          {Array.from({ length: 39 }, (_, k) => {
            const i = k * 3 + nhom;
            return <path key={i} transform={`translate(${14 + (i % 39) * 28} ${20 + Math.floor(i / 39) * 40})`} d="M0-13Q8-2 6 4A6 6 0 0 1-6 4Q-8-2 0-13ZM-5 13H5V15H-5Z" />;
          })}
        </g>
      ))}
    </svg>
  );
}
