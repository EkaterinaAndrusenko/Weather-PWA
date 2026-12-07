module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: { surface: "#1c1c1e", control: "#202021" },
      fontFamily: { sans: ["Inter Variable", "Inter", "Segoe UI", "sans-serif"] },
      screens: { wide: "1001px" },
      keyframes: { float: { to: { transform: "translateY(-4px) rotate(2deg)" } } },
      animation: { float: "float 5s ease-in-out infinite alternate" }
    }
  }
};
