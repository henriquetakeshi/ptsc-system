export type InformationLanguage = 'pt' | 'en';
export type InformationDocument = 'sobre' | 'privacidade' | 'termos';
export const SCHOOL_CONTACT = 'joyful.village233@gmail.com';
export const PUBLIC_SITE_ORIGIN = 'https://ptsc.joyful.com.br';
export const informationLinks = {
  pt: { sobre: 'Sobre o PTSC', privacidade: 'Privacidade', termos: 'Termos de uso', portal: 'Acessar o sistema', language: 'Idioma', updated: 'Atualizado em 25 de novembro de 2026', contact: 'Fale com a Joyful Village' },
  en: { sobre: 'About PTSC', privacidade: 'Privacy', termos: 'Terms of use', portal: 'Sign in', language: 'Language', updated: 'Updated November 25, 2026', contact: 'Contact Joyful Village' }
} as const;
