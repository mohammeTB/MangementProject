/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}", 
    ],
    theme: {
        extend: {
            keyframes: {
            shake: {
                '0%, 100%': { transform: 'translateX(0)' },
                '10%, 30%, 50%, 70%, 90%': { transform: 'translateX(-6px)' },
                '20%, 40%, 60%, 80%': { transform: 'translateX(6px)' },
            },
            'glow-pulse': {
                '0%, 100%': { opacity: 1, filter: 'brightness(1)' },
                '50%': { opacity: 0.7, filter: 'brightness(1.5)' },
            }
            },
            animation: {
            shake: 'shake 0.4s cubic-bezier(.36,.07,.19,.97) both',
            'glow-pulse': 'glow-pulse 1.5s infinite',
            }
        },
    },
    plugins: [],
}