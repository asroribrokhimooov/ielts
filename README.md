# Edvex

O‘zbek tilidagi IELTS Academic va General Training tayyorgarlik platformasi.

## Ishga tushirish

Node.js 22+, Rust 1.85+ va Python 3.10+ kerak. Loyiha ildizidan:

```sh
npm ci
npm run dev
```

Ilova 3000-portda. Next.js /api so‘rovlarini NestJS serveriga (3101-port) yuboradi. API portini o‘zgartirsangiz, bir xil `API_PORT` qiymatini build va start paytida bering.

Cloud’da Rust /workspace/.ielts-toolchain ichiga o‘rnatilgan bo‘lsa, build yoki dev buyrug‘idan oldin uni faollashtiring:

```sh
export CARGO_HOME=/workspace/.ielts-toolchain/cargo
export RUSTUP_HOME=/workspace/.ielts-toolchain/rustup
export PATH="$CARGO_HOME/bin:$PATH"
```

```sh
npm run typecheck
npm run build
npm start
```

## Platforma

Sidebar orqali kunlik yo‘l, ko‘nikma mashqlari, taymerli mocklar, xatolar daftari, natijalar va maqsad sozlamalari ochiladi. Har bir mock 40 ta Listening savoli, 40 ta Reading savoli, ikki Writing vazifasi va uchta Speaking qismidan iborat. Listening audio fayllari ushbu loyiha uchun sintetik ovozda tayyorlangan. Variantlar o‘quv mashqlari sifatida yozilgan va rasmiy band aniqligi bo‘yicha kalibrlanmagan.

NestJS topshiriqlarni tanlaydi va yuborilgan javoblarni boshqaradi. Rust ballni hisoblaydi. Python natijalar, Writing kuzatuvlari va ustuvor tayyorlov rejasini qaytaradi. Writing va Speaking bandlari ixtiyoriy o‘z bahosiga tayanadi. Speaking ovozini yozib, mashq ichida qayta tinglash mumkin. Maqsadlar, topshirilgan javoblar va oxirgi 30 ta urinish qurilmadagi brauzerda saqlanadi. Akkaunt va qurilmalararo sinxronlash kelgusi ishga tegishli.

## Kengaytirilgan mashqlar

- **Bugun** — haftalik maqsad, bajarilgan kunlar va navbatdagi ko‘nikma.
- **Mashqlar** — ko‘nikma, daraja va savol turi bo‘yicha filtrlanadigan kutubxona. Murakkab Reading topshiriqlarida True/False/Not Given, sarlavha moslash, variant tanlash va matndan javob topish bor.
- **Mock testlar** — bo‘lim taymerlari, savollarni belgilab qo‘yish va saqlangan mashqni davom ettirish. Vaqtli sinovda taymer tanaffus paytida ham yuradi.
- **Xatolar daftari** — javobni xotiradan qayta tekshirish va 1, 3, 7 yoki 14 kunlik oraliqlarda takrorlash.
- **Natijalar** — savol turi bo‘yicha aniqlik, 7 va 30 kunlik kuzatuv, Writing kuzatuvlari va Speaking ovoz arxivi.
- **Sozlamalar** — maqsad, haftalik mashq kunlari va JSON nusxa olish yoki tiklash. Ovoz yozuvlari brauzerning IndexedDB xotirasida qoladi.

Saqlangan sinov tokenlarini server qayta ishga tushgach ham tekshirish uchun NestJS Git’dan chiqarilgan `.edvex-data` ichida mahalliy imzolash kaliti yaratadi.

## IELTS Studio

- **Essay Check** Academic Task 1, General Training Task 1 va Task 2 javoblarini to‘rtta IELTS mezoni bo‘yicha tekshiradi. Lokal Python tahlili matndan dalil, ehtimoliy til xatolari, tuzilma ko‘rsatkichlari va tahrir tavsiyalarini qaytaradi. Essay tahlili uchun band hisoblanmaydi.
- **Speaking Coach** suhbat mashqi, mavzuga mos savollar, javob uzunligi va misollar bo‘yicha izoh, ovoz yozish va savolni o‘qib berish. Nutqni matnga aylantirish mos brauzerning nutq xizmatidan foydalanadi. Talaffuz mashqi uchun yozuvni qayta tinglash mumkin.
- **Bildirishnomalar** yakunlangan mashqlar, essay tahlili, speaking suhbatlari va takrorlashlar uchun. Kunlik eslatmalar Edvex sahifasi ochiq bo‘lganda ko‘rsatiladi.
- **Sozlamalar** qidiruv, tizimga mos yoki mustaqil mavzu, qisqartirilgan harakat, Reading ko‘rinishi, ovoz tezligi va bildirishnoma boshqaruvi.
- **Kontent** Edvex original mocklari va [IELTS rasmiy kutubxonasi manbalari](docs/ielts-kontent-manbalari.md).
