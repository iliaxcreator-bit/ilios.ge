import { type Locale } from './i18n';

export interface CoverStageRect {
  width: number;
  height: number;
  left: number;
  top: number;
}

export function computeCoverStageRect(
  containerWidth: number,
  containerHeight: number,
  mediaAspect = 16 / 9,
  posX = 0.5,
  posY = 0.36
): CoverStageRect {
  if (
    !Number.isFinite(containerWidth) ||
    !Number.isFinite(containerHeight) ||
    containerWidth <= 0 ||
    containerHeight <= 0 ||
    !Number.isFinite(mediaAspect) ||
    mediaAspect <= 0
  ) {
    return { width: 0, height: 0, left: 0, top: 0 };
  }

  const containerAspect = containerWidth / containerHeight;

  if (containerAspect < mediaAspect) {
    const height = containerHeight;
    const width = height * mediaAspect;
    const left = (containerWidth - width) * posX;
    return { width, height, left, top: 0 };
  }

  const width = containerWidth;
  const height = width / mediaAspect;
  const top = (containerHeight - height) * posY;
  return { width, height, left: 0, top };
}

export type WallScreenId =
  | 'left-wall'
  | 'window-left'
  | 'right-portrait'
  | 'right-wide';

export interface PortfolioVideoItem {
  id: string;
  screenId: WallScreenId;
  indexLabel: string;
  title: string;
  category: string;
  durationLabel: string;
  summary: string;
  outcome: string;
  videoSrc: string;
  posterSrc: string;
  followUpPrompt: string;
}

const PORTFOLIO_BY_LOCALE: Record<Locale, readonly PortfolioVideoItem[]> = {
  ka: [
    {
      id: 'ai-motion-systems',
      screenId: 'left-wall',
      indexLabel: '01',
      title: 'AI Motion და ბრენდ-ვიზუალიზაცია',
      category: 'AI ვიდეო კამპანია · 2026',
      durationLabel: '0:06',
      summary:
        'გენერაციული 3D და მოძრავი გრაფიკის სინთეზი ტექნოლოგიური ბრენდებისთვის — იდეიდან ფინალურ სარეკლამო რგოლამდე 48 საათში.',
      outcome: '3.2x ჩართულობა Meta და LinkedIn კამპანიებში',
      videoSrc: '/assets/aistudio/_____________________________8f677221_1dd4be66.mp4',
      posterSrc: '/assets/aistudio/Gemini_Generated_Image_4y09gh4y09gh4y09_db7b8990.jpeg',
      followUpPrompt:
        'მაინტერესებს AI ვიდეო კამპანიის დამზადება ჩვენი ბრენდისთვის — როგორ მიმდინარეობს პროცესი?',
    },
    {
      id: 'digital-spokesperson',
      screenId: 'window-left',
      indexLabel: '02',
      title: 'ინტერაქციული AI ავატარი და ოფისი',
      category: 'ციფრული პერსონაჟი · ვებ-გამოცდილება',
      durationLabel: '0:04',
      summary:
        'ცოცხალი მიმიკა, ბუნებრივი სუნთქვა და სტუდიური განათება — ბრენდის წარმომადგენელი, რომელიც მომხმარებელს პირისპირ ესაუბრება.',
      outcome: '+64% დიალოგის დაწყება საიტზე შემოსვლისას',
      videoSrc: '/assets/aistudio/Person_breathing_and_blinking_7da2ca90_93ebc8f7.mp4',
      posterSrc: '/assets/aistudio/Gemini_Generated_Image_4y09gh4y09gh4y09_db7b8990.jpeg',
      followUpPrompt:
        'როგორ შეგვიძლია მსგავსი ინტერაქციული AI ასისტენტი დავამატოთ ჩვენს საიტზე?',
    },
    {
      id: 'architectural-studio-film',
      screenId: 'right-portrait',
      indexLabel: '03',
      title: 'არქიტექტურული AI გარემო და პორტრეტი',
      category: 'სტუდიური პროდაქშენი · რეკლამა',
      durationLabel: '0:06',
      summary:
        'ფოტორეალისტური ინტერიერის, თბილი განათებისა და მინის ფაქტურების შერწყმა ბრენდის პრემიუმ პოზიციონირებისთვის.',
      outcome: 'პროდაქშენის ბიუჯეტის 70%-იანი ოპტიმიზაცია',
      videoSrc: '/assets/aistudio/Creating_person_blinking_and_bre__8bd1e064_0c04fad6.mp4',
      posterSrc: '/assets/aistudio/Gemini_Generated_Image_4y09gh4y09gh4y09_db7b8990.jpeg',
      followUpPrompt:
        'რა ღირს პრემიუმ AI ვიდეო რგოლის შექმნა ჩვენი პროდუქტისთვის?',
    },
    {
      id: 'future-tech-reel',
      screenId: 'right-wide',
      indexLabel: '04',
      title: 'ტექნოლოგიური სცენარი და სინემატიკა',
      category: 'Performance კრეატივი · Reels / Ads',
      durationLabel: '0:06',
      summary:
        'მაღალკონვერსიული ვიდეო სცენარები AI რობოტიკის, ფინტექისა და SaaS პროდუქტების სწრაფი გაშვებისთვის.',
      outcome: '2.4x ROAS პირველივე სატესტო სპრინტზე',
      videoSrc: '/assets/aistudio/_____________________________8f677221_1dd4be66.mp4',
      posterSrc: '/assets/aistudio/Gemini_Generated_Image_4y09gh4y09gh4y09_db7b8990.jpeg',
      followUpPrompt:
        'გვინდა Performance ვიდეო კრეატივების სერია — რა ვადებში ამზადებთ?',
    },
  ],
  en: [
    {
      id: 'ai-motion-systems',
      screenId: 'left-wall',
      indexLabel: '01',
      title: 'AI Motion & Brand Visualization',
      category: 'AI Video Campaign · 2026',
      durationLabel: '0:06',
      summary:
        'Generative 3D and motion design crafted for modern tech brands — from concept to final campaign cut in 48 hours.',
      outcome: '3.2x engagement across Meta & LinkedIn campaigns',
      videoSrc: '/assets/aistudio/_____________________________8f677221_1dd4be66.mp4',
      posterSrc: '/assets/aistudio/Gemini_Generated_Image_4y09gh4y09gh4y09_db7b8990.jpeg',
      followUpPrompt:
        'I am interested in an AI video campaign for our brand — how does the workflow look?',
    },
    {
      id: 'digital-spokesperson',
      screenId: 'window-left',
      indexLabel: '02',
      title: 'Interactive AI Avatar & Virtual Office',
      category: 'Digital Spokesperson · Web Experience',
      durationLabel: '0:04',
      summary:
        'Natural breathing, lifelike presence, and architectural studio lighting — a brand strategist welcoming visitors face to face.',
      outcome: '+64% conversation start rate upon site arrival',
      videoSrc: '/assets/aistudio/Person_breathing_and_blinking_7da2ca90_93ebc8f7.mp4',
      posterSrc: '/assets/aistudio/Gemini_Generated_Image_4y09gh4y09gh4y09_db7b8990.jpeg',
      followUpPrompt:
        'How can we integrate a similar interactive AI host on our website?',
    },
    {
      id: 'architectural-studio-film',
      screenId: 'right-portrait',
      indexLabel: '03',
      title: 'Architectural AI Environment & Portrait',
      category: 'Studio Production · Commercial',
      durationLabel: '0:06',
      summary:
        'Photorealistic interiors, warm tungsten light, and sculpted glass textures engineered for premium brand positioning.',
      outcome: '70% production budget optimization',
      videoSrc: '/assets/aistudio/Creating_person_blinking_and_bre__8bd1e064_0c04fad6.mp4',
      posterSrc: '/assets/aistudio/Gemini_Generated_Image_4y09gh4y09gh4y09_db7b8990.jpeg',
      followUpPrompt:
        'What is the pricing for creating a premium AI commercial film for our product?',
    },
    {
      id: 'future-tech-reel',
      screenId: 'right-wide',
      indexLabel: '04',
      title: 'Tech Storytelling & Cinematic Ads',
      category: 'Performance Creative · Reels / Ads',
      durationLabel: '0:06',
      summary:
        'High-converting video scripts and visuals built for rapid AI, fintech, and SaaS product launches.',
      outcome: '2.4x ROAS in the very first test sprint',
      videoSrc: '/assets/aistudio/_____________________________8f677221_1dd4be66.mp4',
      posterSrc: '/assets/aistudio/Gemini_Generated_Image_4y09gh4y09gh4y09_db7b8990.jpeg',
      followUpPrompt:
        'We need a series of performance video creatives — what is your turnaround time?',
    },
  ],
  ru: [
    {
      id: 'ai-motion-systems',
      screenId: 'left-wall',
      indexLabel: '01',
      title: 'AI Motion и бренд-визуализация',
      category: 'AI-видеокампания · 2026',
      durationLabel: '0:06',
      summary:
        'Синтез генеративного 3D и моушн-дизайна для технологических брендов — от идеи до финального ролика за 48 часов.',
      outcome: '3.2x вовлеченность в кампаниях Meta и LinkedIn',
      videoSrc: '/assets/aistudio/_____________________________8f677221_1dd4be66.mp4',
      posterSrc: '/assets/aistudio/Gemini_Generated_Image_4y09gh4y09gh4y09_db7b8990.jpeg',
      followUpPrompt:
        'Нам интересна AI-видеокампания для бренда — как строится процесс работы?',
    },
    {
      id: 'digital-spokesperson',
      screenId: 'window-left',
      indexLabel: '02',
      title: 'Интерактивный AI-аватар и офис',
      category: 'Цифровой амбассадор · Веб-опыт',
      durationLabel: '0:04',
      summary:
        'Живая мимика, естественное дыхание и студийный свет — представитель бренда, который общается с клиентами лично.',
      outcome: '+64% к началу диалогов сразу после входа на сайт',
      videoSrc: '/assets/aistudio/Person_breathing_and_blinking_7da2ca90_93ebc8f7.mp4',
      posterSrc: '/assets/aistudio/Gemini_Generated_Image_4y09gh4y09gh4y09_db7b8990.jpeg',
      followUpPrompt:
        'Как мы можем добавить такого же интерактивного AI-ассистента на наш сайт?',
    },
    {
      id: 'architectural-studio-film',
      screenId: 'right-portrait',
      indexLabel: '03',
      title: 'Архитектурная AI-среда и портрет',
      category: 'Студийный продакшн · Реклама',
      durationLabel: '0:06',
      summary:
        'Фотореалистичный интерьер, теплый свет и стеклянные фактуры для премиального позиционирования бренда.',
      outcome: 'Оптимизация продакшн-бюджета на 70%',
      videoSrc: '/assets/aistudio/Creating_person_blinking_and_bre__8bd1e064_0c04fad6.mp4',
      posterSrc: '/assets/aistudio/Gemini_Generated_Image_4y09gh4y09gh4y09_db7b8990.jpeg',
      followUpPrompt:
        'Сколько стоит создание премиального AI-видеоролика для нашего продукта?',
    },
    {
      id: 'future-tech-reel',
      screenId: 'right-wide',
      indexLabel: '04',
      title: 'Технологический сценарий и синематика',
      category: 'Performance-креатив · Reels / Ads',
      durationLabel: '0:06',
      summary:
        'Высококонверсионные видеосценарии и визуал для быстрого запуска AI, финтех и SaaS-продуктов.',
      outcome: '2.4x ROAS уже на первом тестовом спринте',
      videoSrc: '/assets/aistudio/_____________________________8f677221_1dd4be66.mp4',
      posterSrc: '/assets/aistudio/Gemini_Generated_Image_4y09gh4y09gh4y09_db7b8990.jpeg',
      followUpPrompt:
        'Нам нужна серия performance-видеокреативов — какие сроки производства?',
    },
  ],
};

export const PORTFOLIO_ITEMS: readonly PortfolioVideoItem[] = PORTFOLIO_BY_LOCALE.ka;

export function getPortfolioItems(locale: Locale = 'ka'): readonly PortfolioVideoItem[] {
  return PORTFOLIO_BY_LOCALE[locale] ?? PORTFOLIO_BY_LOCALE.ka;
}

export function resolvePortfolioItem(
  idOrScreen: string | null | undefined,
  locale: Locale = 'ka'
): PortfolioVideoItem {
  const list = getPortfolioItems(locale);
  if (idOrScreen) {
    const found = list.find(
      (item) => item.id === idOrScreen || item.screenId === idOrScreen
    );
    if (found) {
      return found;
    }
  }
  return list[0];
}
