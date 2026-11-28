# TeamFlow Frontend (React + Vite)

## Ishga tushirish
    npm install
    npm run dev        # http://localhost:5173
Backend `http://localhost:4989` da ishlab turishi kerak. Dev rejimda `/api` so'rovlari Vite proxy orqali backend'ga ketadi (CORS kerak emas).

## Production
    cp .env.example .env     # VITE_API_URL ni backend manziliga o'zgartiring
    npm run build            # dist/ papkasini istalgan statik hostingga qo'ying
Backend `.env` dagi `CORS_ORIGIN` ga frontend manzilini yozing.

## Tuzilma
    src/api.js        fetch qatlami + barcha backend yo'llari (R obyekti)
    src/ctx.jsx       til, foydalanuvchi, jamoalar, toast
    src/i18n.js       UZ / RU / EN
    src/pages/        Auth, Dashboard, Projects, Board (kanban), Team
    src/components/   Layout, Modal/Form, Splash (video intro), Page, LangBar

Backend yo'llari mos kelmasa, faqat `src/api.js` dagi `R` ni o'zgartiring.

## FlowAI (AI Studio)
Sahifa: `/app/ai`. Backend moduli: `backend-addons/ai/` (o'qing: `backend-addons/ai/README.md`).
Backend'ga ulamasangiz AI Studio xato xabari ko'rsatadi, soxta javob bermaydi.
Vazifa oynasidagi "AIga topshirish" tugmasi vazifa matnini AI Studio'ga yuboradi.

## Yangi imkoniyatlar (backend v2 bilan)
- Yorug'/qora rejim va asosiy rang (Sozlamalar), 3 til.
- Profil rasmi (yuklash), profil sahifasi (`/app/u/:id`): baho, statistika, "в сети" / "12:34 da kirgan edi".
- Do'stlar: har bir foydalanuvchining ochiq ID'si (`#1234567`), ID / @username / email bilan topish, so'rovlar.
- Chat (Telegram uslubida shaxsiy suhbatlar + Discord uslubida server kanallari), real vaqtda, "yozmoqda...", reaksiyalar, javob, tahrirlash.
- Jamoaga taklif: odam saytda bormi tekshiriladi; bor bo'lsa taklif yuboriladi (u qabul qiladi), yo'q bo'lsa havola Telegram/WhatsApp/SMS/Facebook/Instagram/Email orqali yuboriladi.
- Loyiha muqovasi, katta kartalar, "Tayyor loyiha": fayllar, ZIP, jonli ko'rish, GitHub va Netlify'ga joylash (serverda token bo'lsa).
- Bajarilgan vazifani 1-5 yulduz bilan baholash.
- AI Studio: o'z kodingizni qo'yib, yonida jonli ko'rish; loyihaga saqlash.
- Google/GitHub orqali kirish (serverda kalit bo'lsa tugmalar chiqadi), parolni tiklash, `/join/KOD` havolasi.

## Hali yo'q
Ovozli xona interfeysi (backend signaling tayyor), kalendar sahifasi, fayllar sahifasi (loyiha fayllari "Tayyor loyiha" oynasida), admin panel sahifalari.

## Render'ga joylash (frontend)
Render > New > **Static Site** > repo'ni tanlang. Build Command: `npm install && npm run build`, Publish Directory: `dist`.
Environment: `VITE_API_URL=https://<backend-nomi>.onrender.com/api` (frontend qurilayotganda o'qiladi, o'zgartirsangiz qayta joylang).
**Redirects/Rewrites** bo'limida qoida qo'shing: Source `/*`, Destination `/index.html`, Action `Rewrite` (aks holda sahifani yangilaganda 404 chiqadi).
Netlify'da `public/_redirects` fayli buni o'zi hal qiladi.

## Dizayn va yangi sahifalar (v2.1)
- Premium dizayn tizimi: Space Grotesk + Manrope shriftlari (paket ichida), shisha kartalar, aurora fon, ikonkali yon panel, rangli muhimlik yorliqlari, ko'rinmas scrollbar (scroll ishlaydi). Mavzu va asosiy rangni Sozlamalardan o'zgartiring.
- Admin panel (`/app/admin`): foydalanuvchi qo'shish, jamoaga biriktirish, jamoa a'zolarini boshqarish, barcha takliflar, hisobotlar, faoliyat jurnali.
- Do'stlar: email/@username/ID bilan qidirish, odamlar katalogi, so'rovlar, do'stlikni tugatish. Chat faqat do'stlar bilan.
- Loyiha a'zolari va taklif: email, havola (`/invite/TOKEN`), qabul qilish yoki rad etish; qabul qilgan odam loyihaga ham qo'shiladi.
- Sessiya: server yangi token bersa avtomatik almashadi; sessiya tugasa tushunarli xabar bilan login sahifasiga qaytariladi.
# flowteam
# teamflow-frontend
