export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#09111f",
        accent: "#f97316",
        glow: "#fde68a",
        mint: "#22c55e",
        coral: "#ef4444",
      },
      fontFamily: {
        display: ["Poppins", "sans-serif"],
        body: ["Manrope", "sans-serif"],
      },
      boxShadow: {
        card: "0 20px 45px rgba(15, 23, 42, 0.18)",
      },
      backgroundImage: {
        mesh: "radial-gradient(circle at top left, rgba(249,115,22,0.22), transparent 35%), radial-gradient(circle at top right, rgba(59,130,246,0.18), transparent 30%), linear-gradient(135deg, #fff7ed 0%, #ffffff 50%, #eff6ff 100%)",
      },
    },
  },
  plugins: [],
};
