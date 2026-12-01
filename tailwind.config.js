const { platformSelect } = require('nativewind/theme');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      fontFamily: {
        // MT5's bold condensed face (symbols, prices, titles). System fonts, nothing to bundle.
        condensed: platformSelect({
          ios: 'AvenirNextCondensed-DemiBold',
          android: 'sans-serif-condensed',
          default: 'system-ui',
        }),
      },
      colors: {
        // iOS dark-mode system palette (matches the MT5 design)
        background: '#000000',
        card: '#1C1C1E',
        elevated: '#2C2C2E',
        separator: '#38383A',
        label: '#FFFFFF',
        secondary: '#8E8E93',
        chevron: '#5A5A5F',
        accent: '#0A84FF',
        danger: '#FF3B30',
        buy: '#3D85F7', // buy side & positive P/L
        sell: '#E8554A', // sell side & negative P/L
        muted: '#B4B4B9', // secondary row text on History
      },
    },
  },
  plugins: [],
};
