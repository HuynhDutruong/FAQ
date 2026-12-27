// Chạy: npx tsx src/lib/lichLe.check.ts
import assert from 'node:assert';
import { gioTheoThu, leKeTiep, lichGop } from './lichLe';

const a = { weekdayMass: ['05:00', '17:00'], saturdayMass: ['17:30'], sundayMass: ['7:30', '05:00', '17:30'] };
assert.deepEqual(gioTheoThu(a, 0), ['05:00', '07:30', '17:30']);
assert.deepEqual(lichGop(a).map((n) => n.ten), ['Thứ Hai đến Thứ Sáu', 'Thứ Bảy', 'Chúa Nhật']);
const cn = (h: number, m: number) => new Date(2026, 11, 27, h, m); // Chúa Nhật
assert.equal(leKeTiep(a, cn(16, 20))?.nhan, 'Hôm nay, còn 1 giờ 10 phút');
assert.equal(leKeTiep(a, cn(17, 50))?.nhan, 'Đang cử hành');
assert.equal(leKeTiep(a, cn(20, 0))?.nhan, 'Ngày mai, Thứ Hai');
// Lịch riêng từng thứ thắng lịch chung; ngày không ghi thì không có lễ
const b = { ...a, byDay: { 'Thứ Năm': ['18:30'] } };
assert.deepEqual([gioTheoThu(b, 4), gioTheoThu(b, 1)], [['18:30'], []]);
assert.equal(leKeTiep(b, cn(20, 0))?.nhan, 'Thứ Năm');
assert.equal(leKeTiep({ weekdayMass: [], sundayMass: [] }, cn(8, 0)), null);
console.log('lichLe ok');
