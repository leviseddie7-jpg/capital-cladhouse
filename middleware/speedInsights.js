/**
 * Middleware to inject Vercel Speed Insights script into HTML responses
 * This middleware intercepts HTML responses and adds the Speed Insights tracking code
 */

const speedInsightsMiddleware = (req, res, next) => {
  // Only process HTML responses
  const originalSend = res.send;
  
  res.send = function(data) {
    // Check if response is HTML
    if (res.get('Content-Type') && res.get('Content-Type').includes('text/html')) {
      if (typeof data === 'string' && data.includes('</head>')) {
        // Inject Speed Insights script before closing head tag
        const speedInsightsScript = `
  <!-- Vercel Speed Insights -->
  <script>
    window.si = window.si || function () { (window.siq = window.siq || []).push(arguments); };
  </script>
  <script defer src="/_vercel/speed-insights/script.js"></script>
`;
        data = data.replace('</head>', `${speedInsightsScript}</head>`);
      }
    }
    
    // Call original send with modified or original data
    return originalSend.call(this, data);
  };
  
  next();
};

module.exports = speedInsightsMiddleware;
