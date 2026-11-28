import { FiUsers, FiFolder, FiColumns, FiMessageSquare, FiBarChart2, FiActivity, FiCalendar, FiPaperclip, FiBell, FiRadio, FiCpu } from "react-icons/fi";

export const ICONS = { users: FiUsers, folder: FiFolder, board: FiColumns, comment: FiMessageSquare, chart: FiBarChart2, activity: FiActivity, cal: FiCalendar, file: FiPaperclip, bell: FiBell, chat: FiRadio, ai: FiCpu };

export const C = {
uz: {
  nav: { features: "Imkoniyatlar", how: "Qanday ishlaydi", faq: "FAQ", login: "Kirish", start: "Boshlash", open: "Ilovani ochish" },
  hero: { badge: "Jamoalar uchun yagona ish maydoni", title: "Jamoangiz ishini oddiy va tartibli qiling", sub: "Jamoalar, loyihalar, vazifalar va izohlar bir joyda. Kanban doska bilan har bir vazifa holatini ko'ring.", cta: "Bepul boshlash", cta2: "Imkoniyatlar" },
  stats: [["3", "til: UZ, RU, EN"], ["4", "vazifa holati"], ["3", "jamoa roli"], ["JWT", "xavfsiz kirish"]],
  featTitle: "Hozir ishlayotgan imkoniyatlar",
  features: [["users", "Jamoalar va rollar", "Egasi, admin va a'zo rollari. Email yoki taklif kodi bilan qo'shish."], ["folder", "Loyihalar", "Muddat, rang va avtomatik progress foizi bilan."], ["board", "Kanban doska", "Vazifalarni sudrab holatini o'zgartiring: qilinadi, jarayonda, tekshiruvda, bajarildi."], ["comment", "Izohlar", "Har bir vazifa ostida jamoa muhokamasi."], ["chart", "Dashboard", "Ochiq vazifalar, muddati o'tganlar va yaqin muddatlar bir qarashda."], ["ai", "FlowAI", "AI jamoadosh: unga ish buyuring, u kod yozadi va natijani jonli ko'rasiz."]],
  soonTitle: "Tez orada", soon: [["chat", "Real-time chat"], ["cal", "Kalendar"], ["file", "Fayllar"], ["bell", "Bildirishnomalar"]], soonTag: "Tez orada",
  howTitle: "Qanday ishlaydi", how: [["Ro'yxatdan o'ting", "Bir daqiqada hisob yarating."], ["Jamoa tuzing", "Jamoa yarating va a'zolarni taklif qiling."], ["Ishni boshlang", "Loyiha va vazifalarni doskada boshqaring."]],
  prevTitle: "Doska ko'rinishi", prevNote: "Namuna rasm",
  faqTitle: "Ko'p so'raladigan savollar", faq: [["FlowTeam nima?", "Jamoalar, loyihalar va vazifalarni boshqarish uchun ish maydoni."], ["Qanday rollar bor?", "Jamoa egasi, admin va a'zo. Ruxsatlar rolga qarab tekshiriladi."], ["Qaysi tillar qo'llab-quvvatlanadi?", "O'zbek, rus va ingliz tillari."], ["A'zolarni qanday qo'shaman?", "Email orqali yoki taklif kodini ulashing."]],
  ctaTitle: "Jamoangiz bilan boshlashga tayyormisiz?", footer: "Barcha huquqlar himoyalangan." },
ru: {
  nav: { features: "Возможности", how: "Как это работает", faq: "FAQ", login: "Войти", start: "Начать", open: "Открыть приложение" },
  hero: { badge: "Единое рабочее пространство для команд", title: "Сделайте работу команды простой и упорядоченной", sub: "Команды, проекты, задачи и комментарии в одном месте. Канбан-доска показывает статус каждой задачи.", cta: "Начать бесплатно", cta2: "Возможности" },
  stats: [["3", "языка: UZ, RU, EN"], ["4", "статуса задач"], ["3", "роли в команде"], ["JWT", "безопасный вход"]],
  featTitle: "Что уже работает",
  features: [["users", "Команды и роли", "Роли владельца, админа и участника. Добавление по email или коду."], ["folder", "Проекты", "Со сроками, цветом и автоматическим прогрессом."], ["board", "Канбан-доска", "Перетаскивайте задачи между статусами: к выполнению, в работе, на проверке, готово."], ["comment", "Комментарии", "Обсуждение команды под каждой задачей."], ["chart", "Дашборд", "Открытые, просроченные задачи и ближайшие сроки с одного взгляда."], ["ai", "FlowAI", "AI-напарник: поручите работу, он напишет код, а результат вы увидите вживую."]],
  soonTitle: "Скоро", soon: [["chat", "Чат в реальном времени"], ["cal", "Календарь"], ["file", "Файлы"], ["bell", "Уведомления"]], soonTag: "Скоро",
  howTitle: "Как это работает", how: [["Зарегистрируйтесь", "Создайте аккаунт за минуту."], ["Создайте команду", "Создайте команду и пригласите участников."], ["Приступайте к работе", "Управляйте проектами и задачами на доске."]],
  prevTitle: "Вид доски", prevNote: "Пример-иллюстрация",
  faqTitle: "Частые вопросы", faq: [["Что такое FlowTeam?", "Рабочее пространство для управления командами, проектами и задачами."], ["Какие есть роли?", "Владелец, админ и участник. Права проверяются по роли."], ["Какие языки поддерживаются?", "Узбекский, русский и английский."], ["Как добавить участников?", "По email или поделитесь кодом приглашения."]],
  ctaTitle: "Готовы начать со своей командой?", footer: "Все права защищены." },
en: {
  nav: { features: "Features", how: "How it works", faq: "FAQ", login: "Sign in", start: "Get started", open: "Open app" },
  hero: { badge: "One workspace for your team", title: "Make your team's work simple and organized", sub: "Teams, projects, tasks and comments in one place. See every task's status on a Kanban board.", cta: "Start for free", cta2: "Features" },
  stats: [["3", "languages: UZ, RU, EN"], ["4", "task statuses"], ["3", "team roles"], ["JWT", "secure sign-in"]],
  featTitle: "What works today",
  features: [["users", "Teams & roles", "Owner, admin and member roles. Add people by email or invite code."], ["folder", "Projects", "With deadlines, colors and automatic progress."], ["board", "Kanban board", "Drag tasks between to do, in progress, in review and done."], ["comment", "Comments", "Team discussion under every task."], ["chart", "Dashboard", "Open, overdue and upcoming tasks at a glance."], ["ai", "FlowAI", "An AI teammate: assign it work, it writes the code and you see the result live."]],
  soonTitle: "Coming soon", soon: [["chat", "Real-time chat"], ["cal", "Calendar"], ["file", "Files"], ["bell", "Notifications"]], soonTag: "Soon",
  howTitle: "How it works", how: [["Sign up", "Create an account in a minute."], ["Create a team", "Create a team and invite members."], ["Get to work", "Manage projects and tasks on the board."]],
  prevTitle: "The board", prevNote: "Illustration",
  faqTitle: "Frequently asked questions", faq: [["What is FlowTeam?", "A workspace for managing teams, projects and tasks."], ["What roles exist?", "Owner, admin and member. Permissions are checked by role."], ["Which languages are supported?", "Uzbek, Russian and English."], ["How do I add members?", "By email, or share an invite code."]],
  ctaTitle: "Ready to start with your team?", footer: "All rights reserved." }
};
