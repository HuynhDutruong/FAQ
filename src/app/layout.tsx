import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, EB_Garamond } from "next/font/google";
import "./globals.css";
import "./tu-dao.css";
import { DANH_TINH, GOC, Ld, trang } from '@/lib/seo';
import { tuKhoa } from '@/lib/tuKhoa';
import { LanguageProvider } from '@/lib/i18n/LanguageContext';
import Footer from '@/components/Footer';
import ChatBubble from '@/components/ChatBubble';
import SiteHeader from '@/components/SiteHeader';
import MobileBottomNav from '@/components/MobileBottomNav';
import GoogleTranslateScript from '@/components/GoogleTranslateScript';
import FirebaseAnalytics from '@/components/FirebaseAnalytics';

// Chỉ tải font tiếng Việt. Inter (lang=en) và Noto Sans SC (lang=zh) trước đây
// tải cho MỌI khách nhưng chỉ dùng khi đổi ngôn ngữ — nay để system-ui đảm nhiệm.
// Bỏ luôn weight 500 (chỉ dùng 5 chỗ trong toàn bộ mã nguồn).
const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-be-vietnam-pro",
  subsets: ["vietnamese", "latin"],
  weight: ['400', '600', '700', '800', '900'],
  display: 'swap'
});

// Chữ tiêu đề: dáng chữ sách lễ, có đủ dấu tiếng Việt
const ebGaramond = EB_Garamond({
  variable: "--font-eb-garamond",
  subsets: ['vietnamese', 'latin'],
  display: 'swap'
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#a11220'
};

export const metadata: Metadata = {
  metadataBase: new URL(GOC),
  ...trang({
    duong: '',
    ten: 'Xứ Đoàn TNTT Chánh Tòa Mỹ Tho | Giờ lễ nhà thờ Mỹ Tho',
    moTa: 'Nhà thờ Chánh Tòa Mỹ Tho và Xứ Đoàn Các Thánh Tử Đạo Việt Nam: giờ lễ hôm nay, tin tức giáo xứ, sinh hoạt Thiếu Nhi Thánh Thể (TNTT) và Lời Chúa mỗi ngày.',
    tuKhoa: tuKhoa('chu')
  }),
  authors: [{ name: 'Xứ Đoàn Các Thánh Tử Đạo Việt Nam', url: GOC }],
  publisher: 'Xứ Đoàn Các Thánh Tử Đạo Việt Nam, Giáo xứ Chánh Tòa Mỹ Tho',
  icons: {
    // Chỉ khai favicon nhỏ ở đây. Icon 512px dành riêng cho manifest (cài PWA),
    // nếu khai làm rel=icon thì trình duyệt tải nó trên MỌI trang.
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" }
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }
    ],
    shortcut: "/favicon.ico"
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${beVietnamPro.variable} ${ebGaramond.variable}`} suppressHydrationWarning>
      <head>
        {/* Chọn nền sáng/tối trước khi vẽ trang để không bị nháy */}
        <script
          dangerouslySetInnerHTML={{
            __html: "(function(){var t,c;try{t=localStorage.getItem('giao-dien');c=localStorage.getItem('co-chu')}catch(e){}if(c)document.documentElement.style.setProperty('--co-chu',c);document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')})()"
          }}
        />
        <Ld du={DANH_TINH} />
      </head>
      <body>
        <LanguageProvider>
          <GoogleTranslateScript />
          <FirebaseAnalytics />
          <SiteHeader />
          {children}
          <Footer />
          <ChatBubble />
          <MobileBottomNav />
        </LanguageProvider>
      </body>
    </html>
  );
}
