/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'cl-bg': '#0D1117',
                'cl-surface': '#161B22',
                'cl-border': '#30363D',
                'cl-blue': '#58A6FF',
                'cl-green': '#3FB950',
                'cl-yellow': '#D29922',
                'cl-orange': '#F78166',
                'cl-text': '#E6EDF3',
                'cl-text-secondary': '#8B949E',
                'cl-hover': '#1c2128',
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
                mono: ['JetBrains Mono', 'monospace'],
            },
        },
    },
    plugins: [],
}
