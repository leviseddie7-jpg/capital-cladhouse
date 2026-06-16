/**
 * Vercel Speed Insights utility for Express.js
 * Provides middleware to inject Speed Insights tracking script into HTML responses
 */

/**
 * Middleware to inject Vercel Speed Insights script into HTML responses
 * This should be added before serving static files or rendering HTML
 */
function injectSpeedInsightsMiddleware(options = {}) {
  const { 
    debug = false,
    sampleRate = 1,
    scriptSrc = null,
    beforeSend = null,
    route = null 
  } = options;

  return (req, res, next) => {
    // Store the original send function
    const originalSend = res.send;

    // Override the send function
    res.send = function (data) {
      // Set content type if not set and data looks like HTML
      if (typeof data === 'string' && data.trim().startsWith('<!DOCTYPE html>') || 
          (typeof data === 'string' && data.includes('<html'))) {
        if (!res.get('Content-Type')) {
          res.type('html');
        }
      }

      // Only inject into HTML responses
      const contentType = res.get('Content-Type');
      if (contentType && contentType.includes('text/html') && typeof data === 'string') {
        // Inject Speed Insights script before closing body tag
        const speedInsightsScript = getSpeedInsightsScript(options);
        if (data.includes('</body>')) {
          data = data.replace('</body>', `${speedInsightsScript}</body>`);
        }
      }

      // Call the original send function
      originalSend.call(this, data);
    };

    next();
  };
}

/**
 * Generate the Speed Insights script tag with configuration
 */
function getSpeedInsightsScript(options = {}) {
  const { debug = false, sampleRate, beforeSend, route, scriptSrc, endpoint, dsn } = options;
  
  // Determine script source based on environment
  const src = scriptSrc || 
    (process.env.NODE_ENV === 'development' 
      ? 'https://va.vercel-scripts.com/v1/speed-insights/script.debug.js'
      : '/_vercel/speed-insights/script.js');

  // Build data attributes
  const dataAttrs = [];
  if (dsn) dataAttrs.push(`data-dsn="${dsn}"`);
  if (endpoint) dataAttrs.push(`data-endpoint="${endpoint}"`);
  if (route) dataAttrs.push(`data-route="${route}"`);
  if (sampleRate && sampleRate !== 1) dataAttrs.push(`data-sample-rate="${sampleRate}"`);

  const dataAttrString = dataAttrs.length > 0 ? ' ' + dataAttrs.join(' ') : '';

  // Build the script injection
  let script = `
  <script>
    window.si = window.si || function () { (window.siq = window.siq || []).push(arguments); };
  </script>`;

  // Add beforeSend if provided
  if (beforeSend && typeof beforeSend === 'function') {
    script += `
  <script>
    window.si('beforeSend', ${beforeSend.toString()});
  </script>`;
  }

  // Add the main Speed Insights script
  script += `
  <script defer src="${src}"${dataAttrString}></script>`;

  return script;
}

/**
 * Get Speed Insights script HTML for manual injection
 * Useful for template engines or when you want to inject the script yourself
 */
function getSpeedInsightsHTML(options = {}) {
  return getSpeedInsightsScript(options);
}

module.exports = {
  injectSpeedInsightsMiddleware,
  getSpeedInsightsHTML,
  getSpeedInsightsScript
};
