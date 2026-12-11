export type Locale = 'ka' | 'en' | 'ru';

export interface LocaleOption {
  id: Locale;
  label: string;
  ariaLabel: string;
}

export const LOCALE_OPTIONS: readonly LocaleOption[] = [
  { id: 'ka', label: 'KA', ariaLabel: 'ქართული' },
  { id: 'en', label: 'EN', ariaLabel: 'English' },
  { id: 'ru', label: 'RU', ariaLabel: 'Русский' },
] as const;

export const LOCALE_STORAGE_KEY = 'ilios-locale';

export function resolveLocale(raw: string | null | undefined): Locale {
  if (raw === 'ka' || raw === 'en' || raw === 'ru') {
    return raw;
  }
  return 'ka';
}

export interface AppCopy {
  officeAlt: string;
  logoAlt: string;
  languageSwitchLabel: string;
  audioUnmuteAriaLabel: string;
  audioMuteAriaLabel: string;
  greeting: string;
  inputLabel: string;
  inputPlaceholder: string;
  sendAriaLabel: string;
  chatRegionLabel: string;
  strategistName: string;
  streamingAriaLabel: string;
  clearChat: string;
  clearChatAriaLabel: string;
  thinking: string;
  retry: string;
  inlinePortfolioHeading: string;
  inlinePortfolioSectionLabel: string;
  portfolioModalTitle: string;
  portfolioModalSubtitle: string;
  portfolioCloseAriaLabel: string;
  portfolioOutcomeLabel: string;
  portfolioDiscussCta: string;
  portfolioSelectorLabel: string;
  promptEmptyError: string;
  promptMaxLengthError: (max: number) => string;
  connectionError: string;
  streamUnavailableError: string;
  responseFailedError: string;
  networkError: string;
}

const COPY_MAP: Record<Locale, AppCopy> = {
  ka: {
    officeAlt: 'ილია — ILIOS მარკეტინგული სააგენტოს კრეატიული დირექტორი ოფისში',
    logoAlt: 'ILIOS ლოგო',
    languageSwitchLabel: 'ენის არჩევა',
    audioUnmuteAriaLabel: 'ხმის ჩართვა',
    audioMuteAriaLabel: 'ხმის გამორთვა',
    greeting: 'რით შემიძლია დაგეხმარო?',
    inputLabel: 'დაწერეთ შეკითხვა მარკეტინგულ სააგენტოზე',
    inputPlaceholder: 'მკითხე სერვისებზე, პორტფოლიოზე...',
    sendAriaLabel: 'გაგზავნა',
    chatRegionLabel: 'დიალოგი სტრატეგთან',
    strategistName: 'ილია · ILIOS',
    streamingAriaLabel: 'მიმდინარეობს პასუხის გენერაცია',
    clearChat: 'გასუფთავება',
    clearChatAriaLabel: 'საუბრის გასუფთავება',
    thinking: 'ფიქრობს...',
    retry: 'ხელახლა ცდა',
    inlinePortfolioHeading: 'შერჩეული AI ვიდეო ნამუშევრები',
    inlinePortfolioSectionLabel: 'AI ვიდეო პორტფოლიო ჩატში',
    portfolioModalTitle: 'AI ვიდეო პორტფოლიო',
    portfolioModalSubtitle: 'ILIOS სტუდია · ინტერაქციული შოურუმი',
    portfolioCloseAriaLabel: 'პორტფოლიოს დახურვა',
    portfolioOutcomeLabel: 'შედეგი:',
    portfolioDiscussCta: 'მსგავსი პროექტის განხილვა',
    portfolioSelectorLabel: 'აირჩიეთ პროექტი',
    promptEmptyError: 'ჩაწერეთ შეკითხვა გაგზავნამდე.',
    promptMaxLengthError: (max) => `ტექსტი არ უნდა აღემატებოდეს ${max} სიმბოლოს.`,
    connectionError: 'კავშირის შეცდომა. სცადეთ თავიდან.',
    streamUnavailableError: 'სტრიმინგის არხი მიუწვდომელია.',
    responseFailedError: 'პასუხის მიღება ვერ მოხერხდა.',
    networkError: 'ქსელის შეცდომა. გთხოვთ, სცადოთ ხელახლა.',
  },
  en: {
    officeAlt: 'Ilia — Creative Director at ILIOS Marketing Agency in his office',
    logoAlt: 'ILIOS Logo',
    languageSwitchLabel: 'Select language',
    audioUnmuteAriaLabel: 'Play greeting with sound',
    audioMuteAriaLabel: 'Mute sound',
    greeting: 'How can I help you?',
    inputLabel: 'Write a question for the marketing agency',
    inputPlaceholder: 'Ask about services, portfolio, or your next idea...',
    sendAriaLabel: 'Send message',
    chatRegionLabel: 'Conversation with strategist',
    strategistName: 'Ilia · ILIOS',
    streamingAriaLabel: 'Generating response',
    clearChat: 'Clear',
    clearChatAriaLabel: 'Clear conversation',
    thinking: 'Thinking...',
    retry: 'Try again',
    inlinePortfolioHeading: 'Selected AI Video Works',
    inlinePortfolioSectionLabel: 'AI video portfolio in chat',
    portfolioModalTitle: 'AI Video Portfolio',
    portfolioModalSubtitle: 'ILIOS Studio · Interactive Showroom',
    portfolioCloseAriaLabel: 'Close portfolio',
    portfolioOutcomeLabel: 'Impact:',
    portfolioDiscussCta: 'Discuss a similar project',
    portfolioSelectorLabel: 'Select a project',
    promptEmptyError: 'Please enter a question before sending.',
    promptMaxLengthError: (max) => `Message cannot exceed ${max} characters.`,
    connectionError: 'Connection error. Please try again.',
    streamUnavailableError: 'Streaming channel is unavailable.',
    responseFailedError: 'Could not receive a response.',
    networkError: 'Network error. Please try again.',
  },
  ru: {
    officeAlt: 'Илья — креативный директор маркетингового агентства ILIOS в офисе',
    logoAlt: 'Логотип ILIOS',
    languageSwitchLabel: 'Выбор языка',
    audioUnmuteAriaLabel: 'Включить звук приветствия',
    audioMuteAriaLabel: 'Выключить звук',
    greeting: 'Чем я могу вам помочь?',
    inputLabel: 'Задайте вопрос маркетинговому агентству',
    inputPlaceholder: 'Спросите об услугах, портфолио или вашей идее...',
    sendAriaLabel: 'Отправить',
    chatRegionLabel: 'Диалог со стратегом',
    strategistName: 'Илья · ILIOS',
    streamingAriaLabel: 'Генерация ответа',
    clearChat: 'Очистить',
    clearChatAriaLabel: 'Очистить диалог',
    thinking: 'Думает...',
    retry: 'Повторить',
    inlinePortfolioHeading: 'Избранные AI-видео проекты',
    inlinePortfolioSectionLabel: 'AI-видео портфолио в чате',
    portfolioModalTitle: 'AI-видео портфолио',
    portfolioModalSubtitle: 'Студия ILIOS · Интерактивный шоурум',
    portfolioCloseAriaLabel: 'Закрыть портфолио',
    portfolioOutcomeLabel: 'Результат:',
    portfolioDiscussCta: 'Обсудить похожий проект',
    portfolioSelectorLabel: 'Выберите проект',
    promptEmptyError: 'Введите вопрос перед отправкой.',
    promptMaxLengthError: (max) => `Текст не должен превышать ${max} символов.`,
    connectionError: 'Ошибка соединения. Попробуйте снова.',
    streamUnavailableError: 'Поток данных недоступен.',
    responseFailedError: 'Не удалось получить ответ.',
    networkError: 'Сетевая ошибка. Попробуйте еще раз.',
  },
};

export function getCopy(locale: Locale): AppCopy {
  return COPY_MAP[locale] ?? COPY_MAP.ka;
}
