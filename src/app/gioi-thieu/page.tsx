'use client';

/**
 * Trang cổng của bản khảo cứu lịch sử.
 *
 * Bản gốc dồn khoảng 17.500 chữ vào một địa chỉ: Google không biết xếp trang
 * vào đâu, và ai chỉ muốn tra một cha sở cũng phải tải hết. Nay tách thành bốn
 * gian riêng; trang này chỉ giới thiệu và dẫn đường.
 */

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { BookMarked, ChevronDown } from 'lucide-react';
import { DauMuc } from '@/components/Muc';

const GIAN = [
  {
    href: '/gioi-thieu/giao-hoi',
    so: 'Chương I',
    ten: 'Giáo Hội Hoàn Vũ',
    mo: 'Hai ngàn năm từ bờ hồ Galilê đến Đức Lêô XIV — và đoạn cuối chương kể Tin Mừng đã đến Việt Nam bằng đường nào, từ mốc 1533 cho tới tông sắc năm 1659 lập hai Phủ Doãn Tông Toà.',
    anh: '/images/vatican_st_peter.jpg'
  },
  {
    href: '/gioi-thieu/giao-phan',
    so: 'Chương II',
    ten: 'Giáo Phận Mỹ Tho',
    mo: 'Bắt đầu chỉ bốn năm sau tông sắc ấy, ở những ngôi mộ khắc thập giá tại Ba Giồng — qua máu các vị tử đạo, tới sắc chỉ khai sinh giáo phận năm 1960.',
    anh: '/images/gpmt_linh_muc_doan_1961.jpg'
  },
  {
    href: '/gioi-thieu/giao-xu',
    so: 'Chương III',
    ten: 'Giáo Xứ Chánh Tòa',
    mo: 'Mở ra một tháng sau pháp trường của Chương II, cách mười hai cây số: những người sống sót dựng một họ đạo trong ngôi chùa bỏ hoang bên chợ, rồi ba lần dựng nhà thờ.',
    anh: '/images/lichsu_dai_lo_hung_vuong_xua.jpg'
  },
  {
    href: '/gioi-thieu/xu-doan',
    so: 'Chương IV',
    ten: 'Xứ Đoàn TNTT',
    mo: 'Chương cuối. Vì sao đoàn thiếu nhi tái lập năm 2005 lại mang tên các vị đã chết năm 1861, và vì sao một phong trào Thánh Thể cho trẻ em chỉ có thể ra đời sau năm 1910.',
    anh: '/images/tntt2005_doan_sinh_trong_nha_tho.jpg'
  }
];

export default function TrangCong() {
  return (
    <main className="trang-muc">
      <DauMuc ten="Giới Thiệu" mo="Lịch sử Giáo xứ Chánh Tòa Mỹ Tho và Xứ Đoàn, kể qua bốn chương, có dẫn nguồn.">
        <Link href="/gioi-thieu/tu-lieu"><BookMarked size={20} /> Tư liệu tham khảo</Link>
      </DauMuc>

      <div className="bon-chuong">
        {GIAN.map((g) => (
          <Link key={g.href} href={g.href}>
            <span className="bon-chuong-anh">
              <Image src={g.anh} alt="" fill sizes="(max-width: 767px) 96vw, 550px" />
            </span>
            <span className="bon-chuong-chu">
              <small>{g.so}</small>
              <h2>{g.ten}</h2>
              <p>{g.mo}</p>
            </span>
          </Link>
        ))}
      </div>

      <div className="ds-mo">
        <details>
          <summary><h2>Về bản khảo cứu này</h2><ChevronDown size={24} aria-hidden="true" /></summary>
          <div className="ds-mo-than">
            <p>
              Mỗi mốc đều truy về hồ sơ gốc: văn khố Hội Thừa Sai Paris, tuần báo <em>Les Missions Catholiques</em> tại
              Thư viện Quốc gia Pháp, Công báo Toà Thánh, và tài liệu của Giáo phận Mỹ Tho. Chỗ nào các nguồn mâu thuẫn
              thì ghi rõ là mâu thuẫn; chỗ nào chưa tra được thì ghi <em>chưa cập nhật</em> thay vì suy đoán.
            </p>
            <p>
              Bốn chương là một câu chuyện duy nhất kể ở bốn độ cao. Cùng một năm 1861 xuất hiện ở Chương II như ngày một
              linh mục bị chém, và ở Chương III như ngày một họ đạo ra đời từ chính đám người chạy loạn ấy. Cùng một lễ
              tôn phong năm 1988 ở Chương I trở thành Bổn mạng của giáo phận ở Chương II, rồi thành tên của một xứ đoàn
              thiếu nhi ở Chương IV. Cùng một năm 1910 vừa là năm ngôi thánh đường hoàn thành, vừa là năm Toà Thánh cho
              phép trẻ em rước lễ sớm, điều kiện để bảy mươi năm sau có một Phong trào Thiếu Nhi Thánh Thể.
            </p>
          </div>
        </details>
      </div>
    </main>
  );
}
