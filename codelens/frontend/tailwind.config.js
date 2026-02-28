/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'cl-bg': '#000000',
                'cl-surface': '#0A0A0B',
                'cl-border': '#27272A',
                'cl-primary': '#ededed',
                'cl-blue': '#0070F3',
                'cl-green': '#10B981',
                'cl-yellow': '#F5A623',
                'cl-orange': '#F5A623',
                'cl-text': '#EDEDED',
                'cl-text-secondary': '#A1A1AA',
                'cl-hover': '#18181B',
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
                mono: ['JetBrains Mono', 'monospace'],
            },
        },
    },
    plugins: [],
}
