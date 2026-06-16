/**
 * Speed Insights Middleware for Express
 * 
 * This middleware injects Vercel Speed Insights tracking into HTML responses
 * when serving static frontend files. Speed Insights tracks Web Vitals and
 * performance metrics on the client side.
 * 
 * Only activates in production mode to avoid tracking during development.
 */

const speedInsightsMiddleware = (req, res, next) => {
  // Only inject in production
  if (process.env.NODE_ENV !== 'production') {
    return next();
  }

  // Store original send function
  const originalSend = res.send;

  // Override send function to inject Speed Insights
  res.send = function (data) {
    // Only process HTML responses
    const contentType = res.get('Content-Type') || '';
    if (contentType.includes('text/html') && typeof data === 'string') {
      // Inject Speed Insights script before closing </body> tag
      const speedInsightsScript = `
    <script type="module">
      import { injectSpeedInsights } from '/_vercel/speed-insights/script.js';
      injectSpeedInsights();
    </script>
  `;
      
      // Insert script before closing body tag
      if (data.includes('</body>')) {
        data = data.replace('</body>', `${speedInsightsScript}</body>`);
      } else if (data.includes('</html>')) {
        // Fallback: insert before closing html tag
        data = data.replace('</html>', `${speedInsightsScript}</html>`);
      }
    }

    // Call original send with modified data
    originalSend.call(this, data);
  };

  next();
};

module.exports = speedInsightsMiddleware;
