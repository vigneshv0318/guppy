import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./context/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        abyss: "#041421",
        reef: "#0a2941",
        cyan: "#5ee7ff",
        aqua: "#00d5ff",
        kelp: "#1b5744",
        shell: "#e6fbff",
        coral: "#ff7aa8",
        sun: "#ffd166"
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(94, 231, 255, 0.18), 0 16px 48px rgba(2, 11, 22, 0.36)",
        neon: "0 0 25px rgba(94, 231, 255, 0.3)"
      },
      backgroundImage: {
        "reef-gradient": "radial-gradient(circle at top left, rgba(0, 213, 255, 0.22), transparent 32%), radial-gradient(circle at top right, rgba(151, 71, 255, 0.16), transparent 30%), linear-gradient(135deg, #03111d 0%, #051b2c 50%, #020b14 100%)"
      },
      keyframes: {
        drift: {
          "0%, 100%": { transform: "translate3d(0, 0, 0)" },
          "50%": { transform: "translate3d(0, -18px, 0)" }
        },
        pulseRing: {
          "0%": { transform: "scale(0.94)", opacity: "0.7" },
          "100%": { transform: "scale(1.1)", opacity: "0" }
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" }
        }
      },
      animation: {
        drift: "drift 8s ease-in-out infinite",
        "pulse-ring": "pulseRing 2.4s ease-out infinite",
        shimmer: "shimmer 1.5s linear infinite"
      }
    }
  },
  plugins: []
};

export default config;
