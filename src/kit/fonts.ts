// Self-hosted variable fonts, as file addresses. Only the chosen two are declared on the site.
import cormorant from '@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-normal.woff2?url';
import fraunces from '@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2?url';
import inter from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url';
import manrope from '@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2?url';
import montserrat from '@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2?url';

export const FILES: Record<string, string> = {
  'Cormorant Garamond': cormorant, Fraunces: fraunces, Inter: inter, Manrope: manrope, Montserrat: montserrat,
};

export const faces = (names: string[] = Object.keys(FILES)) =>
  [...new Set(names)]
    .filter((name) => FILES[name])
    .map((name) => `@font-face{font-family:"${name} Variable";font-weight:100 900;font-display:swap;src:url(${FILES[name]}) format("woff2")}`)
    .join('');
