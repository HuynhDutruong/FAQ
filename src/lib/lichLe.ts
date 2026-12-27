import type { MassTime } from './massTimes';

/** Theo Date.getDay(): 0 là Chúa Nhật. */
export const THU = ['Chúa Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
/** Thứ tự đọc của lịch tuần: Thứ Hai trước, Chúa Nhật cuối. */
const TUAN = [1, 2, 3, 4, 5, 6, 0];
const DANG_LE = 45; // phút

type Lich = Pick<MassTime, 'weekdayMass' | 'saturdayMass' | 'sundayMass' | 'byDay'>;
const phut = (g: string) => { const [h, m] = g.split(':').map(Number); return h * 60 + m; };

/** Giờ lễ của một thứ. Có lịch riêng từng thứ (byDay) thì dùng lịch đó. */
export function gioTheoThu(c: Lich, thu: number): string[] {
  const rieng = c.byDay && Object.values(c.byDay).some((g) => g?.length) ? c.byDay : null;
  const ds = rieng
    ? rieng[THU[thu]] ?? []
    : thu === 0 ? c.sundayMass : thu === 6 && c.saturdayMass?.length ? c.saturdayMass : c.weekdayMass;
  const gio = (ds ?? []).flatMap((t) => t.match(/\d{1,2}:\d{2}/g) ?? []).map((t) => t.padStart(5, '0'));
  return [...new Set(gio)].sort();
}

/** Gộp các ngày liền nhau có cùng giờ: "Thứ Hai đến Thứ Sáu". */
export function lichGop(c: Lich) {
  const nhom: { cacThu: number[]; gio: string[] }[] = [];
  for (const thu of TUAN) {
    const gio = gioTheoThu(c, thu);
    const cuoi = nhom.at(-1);
    // Chúa Nhật luôn đứng riêng
    if (cuoi && thu !== 0 && cuoi.gio.join() === gio.join()) cuoi.cacThu.push(thu);
    else nhom.push({ cacThu: [thu], gio });
  }
  return nhom.map(({ cacThu, gio }) => ({
    cacThu,
    gio,
    ten: cacThu.length === 1 ? THU[cacThu[0]] : `${THU[cacThu[0]]} ${cacThu.length === 2 ? 'và' : 'đến'} ${THU[cacThu.at(-1)!]}`
  }));
}

/** Đồng hồ Việt Nam, để người ở nước ngoài vẫn thấy đúng lễ kế tiếp. */
export const gioVietNam = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Ho_Chi_Minh' }));

/** Lễ đang cử hành, hoặc lễ gần nhất trong 7 ngày tới. */
export function leKeTiep(c: Lich, luc: Date) {
  const bayGio = luc.getHours() * 60 + luc.getMinutes();
  for (let i = 0; i <= 7; i++) {
    const thu = (luc.getDay() + i) % 7;
    for (const gio of gioTheoThu(c, thu)) {
      const con = i * 1440 + phut(gio) - bayGio;
      if (con < -DANG_LE) continue;
      const cach = con < 60 ? `còn ${con} phút` : `còn ${Math.floor(con / 60)} giờ${con % 60 ? ` ${con % 60} phút` : ''}`;
      return {
        gio, thu, con,
        nhan: con <= 0 ? 'Đang cử hành' : i === 0 ? `Hôm nay, ${cach}` : i === 1 ? `Ngày mai, ${THU[thu]}` : THU[thu]
      };
    }
  }
  return null;
}
