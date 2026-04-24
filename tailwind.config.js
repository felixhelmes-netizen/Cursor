/** @type {import('tailwindcss').Config} */

// Farb- und Schrift-System angelehnt an citypraxis.de:
//   Primärfarbe:     Limettengrün #a9d600
//   Akzentfarbe:     Teal         #3bafbf
//   Neutrale Töne:   sehr helles off-white + mittleres blaugrau (Header/Fließtext)
//   Schriftarten:    Lilex (Sans, Haupt- und Display-Schrift der Website)

const brand = {
  50:  '#f6fbe6',
  100: '#ecf8cd',
  200: '#dcf0a2',
  300: '#c9e672',
  400: '#b8dd43',
  500: '#a9d600', // Corporate-Ton
  600: '#8ab500',
  700: '#6d8f00',
  800: '#4f6b00',
  900: '#374a00',
};

const accent = {
  50:  '#edf8fa',
  100: '#d3eef2',
  200: '#aadee6',
  300: '#7dcad6',
  400: '#55b8c6',
  500: '#3bafbf', // Corporate-Hover-Ton
  600: '#2e8c99',
  700: '#246c76',
  800: '#1b505a',
  900: '#133a40',
};

// Die bisherige "stone"-Palette wird durch kühlere, etwas neutralere Graustufen
// ersetzt (enger an citypraxis #fbfbfb/#f6f6f6/#ebeaea/#333c4e). Wichtig:
// Wir überschreiben die Standard-Tailwind-Farbe "stone", weil die bestehende App
// durchgehend stone-Klassen verwendet — so bleiben die bestehenden
// Klassennamen im Code gültig, es verschiebt sich nur die Anmutung.
// Warme Braun-Palette (Wittigs Arzt-Farbe). Tailwind hat kein offizielles "brown",
// deshalb als eigenständige Palette definiert. Die 500er ist das sichtbare "Dunkelbraun"
// für Dot/Border, die 200er das Block-Hintergrund-Äquivalent.
const brown = {
  50:  '#faf4ef',
  100: '#f1e4d7',
  200: '#dfc4a8',
  300: '#c79f7a',
  400: '#ad7c53',
  500: '#8b5e3c',
  600: '#6f4a30',
  700: '#563826',
  800: '#3f2a1c',
  900: '#2a1c13',
  950: '#1a110b',
};

const neutral = {
  50:  '#fbfbfb',
  100: '#f6f6f6',
  200: '#ebeaea',
  300: '#d1d1d1',
  400: '#9a9a9a',
  500: '#747474', // Corporate-Textgrau
  600: '#555b66',
  700: '#3f4754',
  800: '#333c4e', // Corporate-Dunkelgrau
  900: '#1f2836',
  950: '#121823',
};

export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand,
        accent,
        brown,
        stone: neutral,
      },
      fontFamily: {
        sans: ['Lilex', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['Lilex', 'ui-serif', 'Georgia', 'serif'],
        display: ['Lilex', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
