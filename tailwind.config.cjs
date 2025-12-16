/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./src/entrypoints/**/*.{ts,tsx}",
        "./src/components/**/*.{ts,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: '#1e1e1e', // VSCode/Obsidian dark gray
                surface: '#252526', // Slightly lighter card bg
                border: '#37373d', // Subtle border
                input: '#2d2d2d',

                // Obsidian Purple Accent
                primary: '#7c3aed', // Violet-600
                'primary-hover': '#6d28d9', // Violet-700

                // Text
                'text-main': '#e5e7eb', // Gray-200
                'text-muted': '#9ca3af', // Gray-400

                // Status
                success: '#10b981',
            },
            fontFamily: {
                sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
                mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
            }
        },
    },
    plugins: [],
}
