/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./src/entrypoints/**/*.{ts,tsx}",
        "./src/components/**/*.{ts,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: '#FFF7EA', // paper-cream
                surface: '#FFFAF3', // paper-white
                border: '#D7C2A8', // dot-tint
                input: '#2d2d2d',

                // Studygram Palette
                'paper-cream': '#FFF7EA',
                'paper-white': '#FFFAF3',
                'dot-tint': '#D7C2A8',
                'ink-primary': '#1F2937', // ink-primary
                'ink-secondary': '#4B5563', // ink-secondary
                'accent-rose': '#BE123C',
                'accent-blue': '#0369A1',

                // Obsidian Purple Accent (Keep for compatibility if needed, else replace)
                primary: '#7c3aed', // Violet-600
                'primary-hover': '#6d28d9', // Violet-700

                // Text (mapped to Studygram ink)
                'text-main': '#1F2937', // ink-primary
                'text-muted': '#4B5563', // ink-secondary

                // Status
                success: '#10b981',
            },
            fontFamily: {
                sans: ['Patrick Hand', 'mali', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
                mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
                pacifico: ['Pacifico', 'cursive'],
                mali: ['Mali', 'cursive'],
                patrick: ['Patrick Hand', 'cursive'],
            }
        },
    },
    plugins: [],
}
