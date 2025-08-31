export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: { center: true, padding: "1rem" },
    extend: {
      colors: {
        brand: '#2563eb',
        'brand-contrast': '#0b1220',
        bg: '#0a0a0b',
        surface: '#111214',
        'surface-2': '#1a1c1f',
        'text-muted': '#9ca3af',
      },
    },
  },
  plugins: [],
};
