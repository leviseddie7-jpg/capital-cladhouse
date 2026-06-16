require("dotenv").config();
const express = require("express");
const path = require("path");
const cors = require("cors");
const connectDB = require("./routes/config/db");
const { injectSpeedInsightsMiddleware } = require("./utils/speedInsights");

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");

connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// Add Vercel Speed Insights middleware
// This will inject the Speed Insights script into HTML responses
app.use(injectSpeedInsightsMiddleware({
  debug: process.env.NODE_ENV === 'development',
  sampleRate: 1, // Track 100% of page views (adjust as needed)
}));

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

app.get("/", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>API Status</title>
    </head>
    <body>
      <h1>API Running...</h1>
      <p>Backend server is operational.</p>
    </body>
    </html>
  `);
});

// Serve frontend static files when in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '..', 'frontend', 'dist')));

  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'frontend', 'dist', 'index.html'));
  });
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
