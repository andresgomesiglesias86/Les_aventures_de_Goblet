/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        creme: '#FFF8EC',
        encre: '#3A2E39',
        doux: '#6B5E68',
        ciel: '#CFE9FA',
        herbe: '#BFE3A8',
        'herbe-fonce': '#A9D893',
        corail: '#F2655F',
        'corail-fonce': '#C2413B',
        menthe: '#BDEBD6',
        'menthe-ombre': '#8FD2B4',
        lilas: '#DCCFF7',
        'lilas-ombre': '#BBA8EA',
        peche: '#FFD8BF',
        'peche-ombre': '#F4B892',
        jaune: '#FFE49A',
        'jaune-ombre': '#F0CB63',
        vert: '#2B7A45',
        'vert-ombre': '#1E5A32',
        or: '#F2B632',
        argent: '#C9D1D9',
        bronze: '#D68A4F',
        sable: '#EADFD2',
        'sable-ombre': '#E3D6C6',
        'sable-clair': '#F3E9DE',
        craie: '#CDBFB2',
      },
      fontFamily: {
        sans: ['Nunito', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '4xl': '32px',
      },
      boxShadow: {
        carte: '0 4px 0 rgba(58,46,57,0.08)',
        'carte-lg': '0 6px 0 rgba(58,46,57,0.08)',
        touche: '0 5px 0 #E3D6C6',
      },
    },
  },
  plugins: [],
}
