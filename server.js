require("dotenv").config();
const express = require("express");
const path = require("path");
const cors = require("cors");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const speedInsightsMiddleware = require("./middleware/speedInsights");

connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// Serve Speed Insights documentation and resources
app.use('/speed-insights', express.static(path.join(__dirname, 'public')));

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

app.get("/", (req, res) => {
  res.send("API Running...");
});

// Serve frontend static files when in production
if (process.env.NODE_ENV === 'production') {
  // Apply Speed Insights middleware to inject tracking into HTML responses
  app.use(speedInsightsMiddleware);
  
  app.use(express.static(path.join(__dirname, '..', 'frontend', 'dist')));

  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'frontend', 'dist', 'index.html'));
  });
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
