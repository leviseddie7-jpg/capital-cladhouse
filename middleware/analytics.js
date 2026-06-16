/**
 * Vercel Web Analytics Middleware
 * 
 * This middleware injects the Vercel Web Analytics script into HTML responses.
 * It intercepts HTML responses and adds the analytics tracking code.
 */

const fs = require('fs');
const path = require('path');

/**
 * Creates an analytics injection middleware for Express.js
 * 
 * This middleware:
 * 1. Intercepts responses that serve HTML files
 * 2. Injects the Vercel Web Analytics script into the <head> tag
 * 3. Ensures analytics are only active in production mode
 * 
 * @returns {Function} Express middleware function
 */
function createAnalyticsMiddleware() {
  return function analyticsMiddleware(req, res, next) {
    // Only inject analytics in production
    if (process.env.NODE_ENV !== 'production') {
      return next();
    }

    // Store the original send function
    const originalSend = res.send;

    // Override the send function
    res.send = function(data) {
      // Only inject into HTML responses
      const contentType = res.get('Content-Type');
      if (contentType && contentType.includes('text/html') && typeof data === 'string') {
        // Inject analytics script into the <head> tag
        const analyticsScript = `
    <script>
      window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
    </script>
    <script defer src="/_vercel/insights/script.js"></script>`;
        
        // Find the closing </head> tag and inject the script before it
        if (data.includes('</head>')) {
          data = data.replace('</head>', `${analyticsScript}\n  </head>`);
        } else if (data.includes('<head>')) {
          // If no closing head tag, inject after opening head tag
          data = data.replace('<head>', `<head>${analyticsScript}`);
        } else if (data.includes('<html>')) {
          // If no head tag at all, inject after opening html tag
          data = data.replace('<html>', `<html>\n  <head>${analyticsScript}\n  </head>`);
        }
      }

      // Call the original send function with modified data
      originalSend.call(this, data);
    };

    next();
  };
}

module.exports = createAnalyticsMiddleware;
