/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: {
          base: '#FFF5B8', // Warm Butter-Cream
        },
        clay: {
          apricot: '#F8B884', // Lowkey Apricot Clay
          elevated: '#F5A66B', // Elevated Clay
          cta: '#FF9B54', // Warm Terracotta for primary actions
          highlight: 'rgba(255, 255, 255, 0.70)',
          shadow: 'rgba(160, 85, 30, 0.18)',
        },
        ink: {
          primary: '#4A3B18', // Roasted Amber (AAA contrast > 7:1)
          muted: 'rgba(74, 59, 24, 0.72)',
          subtle: 'rgba(74, 59, 24, 0.45)',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        // Concentric Corner Calculus: Radius_inner = max(8px, Radius_outer - Padding)
        card: '32px',
        inner: '24px',
        btn: '20px',
        chip: '16px',
      },
      boxShadow: {
        // Dual-inset specular highlights + multi-tier diffused ambient drop shadows
        'clay-card':
          '0 16px 32px -8px rgba(180, 105, 50, 0.28), 0 6px 12px -3px rgba(180, 105, 50, 0.15), inset 3px 3px 6px rgba(255, 255, 255, 0.70), inset -3px -3px 6px rgba(160, 85, 30, 0.18)',
        'clay-btn':
          '0 10px 20px -4px rgba(180, 105, 50, 0.35), 0 4px 6px -2px rgba(180, 105, 50, 0.2), inset 2px 2px 4px rgba(255, 255, 255, 0.75), inset -2px -2px 4px rgba(160, 85, 30, 0.2)',
        'clay-btn-active':
          '0 2px 4px 0 rgba(180, 105, 50, 0.25), inset 2px 2px 4px rgba(160, 85, 30, 0.25), inset -1px -1px 2px rgba(255, 255, 255, 0.4)',
        'clay-puck':
          '0 10px 20px -4px rgba(180, 105, 50, 0.3), inset 2px 2px 4px rgba(255, 255, 255, 0.7)',
        'clay-pill':
          '0 14px 28px -6px rgba(180, 105, 50, 0.32), 0 4px 8px -2px rgba(180, 105, 50, 0.18), inset 2px 2px 5px rgba(255, 255, 255, 0.75), inset -2px -2px 5px rgba(160, 85, 30, 0.15)',
        'clay-chip':
          '0 4px 8px -2px rgba(180, 105, 50, 0.2), inset 1.5px 1.5px 3px rgba(255, 255, 255, 0.65), inset -1.5px -1.5px 3px rgba(160, 85, 30, 0.15)',
      },
      transitionTimingFunction: {
        spring: 'cubic-bezier(0.32, 0.72, 0, 1)',
      },
    },
  },
  plugins: [],
};

