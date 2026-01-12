/** @type {import('tailwindcss').Config} */
module.exports = {
    mode: 'jit',
    purge: ['./public/index.html', './src/**/*.{vue,html,js,ts,tsx}'],
    safelist: [
      'bg-red-400',
      'bg-red-600',
      'bg-red-900',
      'bg-orange-400',
      'bg-orange-600',
      'bg-orange-900',
      'bg-amber-400',
      'bg-amber-600',
      'bg-amber-900',
      'bg-green-400',
      'bg-green-600',
      'bg-green-900',
      'bg-cyan-400',
      'bg-cyan-600',
      'bg-cyan-900',
      'bg-blue-400',
      'bg-blue-600',
      'bg-blue-900',
      'bg-purple-400',
      'bg-purple-600',
      'bg-purple-900',
      'bg-pink-400',
      'bg-pink-600',
      'bg-pink-900',
      'bg-gray-400',
      'bg-gray-600',
      'bg-gray-900',
    ],
    theme: {
      extend: {
        container: {
          screens: {
            '2xl': '1920px',
          },
        },
        animation: {
          shimmer: 'shimmer 2s infinite linear',
        },
        keyframes: {
          shimmer: {
            '100%': { transform: 'translateX(100%)' },
          },
        },
        lineHeight: {
          'xl': '1.375rem', 
        },
        boxShadow: {
          custom: '1px 1px 10.1px 0px rgba(0, 0, 0, 0.05)',
        }
      },
    },
    plugins: []
  };
  