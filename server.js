require("dotenv").config();
const express = require("express");
const path = require("path");
const cors = require("cors");
const connectDB = require("./config/db");
const speedInsightsMiddleware = require("./middleware/speedInsights");

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");

connectDB();

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

app.get("/", (req, res) => {
  res.send("API Running...");
});

// Vercel Speed Insights endpoint
// This serves the Speed Insights tracking script
app.get("/_vercel/speed-insights/script.js", (req, res) => {
  const scriptPath = path.join(__dirname, 'node_modules', '@vercel', 'speed-insights', 'dist', 'index.js');
  res.type('application/javascript');
  res.sendFile(scriptPath);
});

// Serve frontend static files when in production
if (process.env.NODE_ENV === 'production') {
  // Apply Speed Insights middleware to inject tracking code into HTML
  app.use(speedInsightsMiddleware);
  
  app.use(express.static(path.join(__dirname, '..', 'frontend', 'dist')));

  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'frontend', 'dist', 'index.html'));
  });
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
