# Vercel Speed Insights Integration Guide

This project has been configured with `@vercel/speed-insights` package to enable performance monitoring.

## What is Speed Insights?

Vercel Speed Insights automatically tracks Web Vitals and other performance metrics for your website, including:
- **LCP (Largest Contentful Paint)** - Loading performance
- **FID (First Input Delay)** - Interactivity
- **CLS (Cumulative Layout Shift)** - Visual stability
- **TTFB (Time to First Byte)** - Server response time
- **FCP (First Contentful Paint)** - Initial render time

## Package Installation

The `@vercel/speed-insights` package has been installed and is available for use:

```bash
npm install @vercel/speed-insights
```

## Backend Configuration

The Express backend (`server.js`) has been configured with:

1. **Speed Insights Middleware** - Automatically injects tracking code into HTML responses in production
2. **Documentation Endpoint** - Visit `/speed-insights/speed-insights.html` for integration examples

## Frontend Integration

Since Speed Insights is a **client-side tracking solution**, you need to integrate it into your frontend application. Choose the appropriate method based on your frontend framework:

### React/Next.js

```jsx
import { SpeedInsights } from '@vercel/speed-insights/react';

function App() {
  return (
    <>
      {/* Your app content */}
      <SpeedInsights />
    </>
  );
}
```

### Vue

```vue
<template>
  <div>
    <!-- Your app content -->
    <SpeedInsights />
  </div>
</template>

<script>
import { SpeedInsights } from '@vercel/speed-insights/vue';

export default {
  components: {
    SpeedInsights
  }
};
</script>
```

### Svelte/SvelteKit

In your root `+layout.js` or `+layout.ts`:

```javascript
import { injectSpeedInsights } from '@vercel/speed-insights/sveltekit';

injectSpeedInsights();
```

### Plain HTML/JavaScript

Add this script to your HTML file:

```html
<script type="module">
  import { injectSpeedInsights } from '@vercel/speed-insights';
  injectSpeedInsights();
</script>
```

### Other Frameworks (Vite, etc.)

In your main entry file:

```javascript
import { injectSpeedInsights } from '@vercel/speed-insights';

injectSpeedInsights({
  debug: false, // Set to true for debug logging in development
  sampleRate: 1 // Track 100% of sessions (0.5 = 50%)
});
```

## Configuration Options

The `injectSpeedInsights()` function accepts the following options:

```javascript
injectSpeedInsights({
  // Enable debug logging (default: true in development)
  debug: false,
  
  // Sample rate (0-1, where 1 = 100% of sessions)
  sampleRate: 1,
  
  // Custom route for dynamic routing
  route: '/custom-route',
  
  // Middleware to modify events before sending
  beforeSend: (event) => {
    // Modify or filter events
    return event;
  }
});
```

## Enabling Speed Insights on Vercel

1. **Deploy your project** to Vercel
2. **Navigate to your project** in the Vercel Dashboard
3. Go to **Settings** → **Speed Insights**
4. **Enable Speed Insights** for your project
5. **Deploy** your application with the integration code
6. **Visit your site** to generate data
7. **View metrics** in the Speed Insights dashboard

## Important Notes

- ✅ Speed Insights **only tracks in production mode** (`NODE_ENV=production`)
- ✅ Works on **Vercel deployments** and self-hosted environments
- ✅ Tracks **real user metrics** (RUM) from actual visitors
- ✅ **Zero-config** on Vercel deployments
- ⚠️ This is a **client-side solution** - it tracks frontend performance only
- ⚠️ Data appears in the dashboard after the first user visits your deployed site

## Middleware Behavior

The included `middleware/speedInsights.js` middleware:

- Only activates in **production mode**
- Automatically injects Speed Insights into **HTML responses**
- Works when serving static frontend files through Express
- Does not affect API routes or non-HTML responses

## Testing the Integration

1. **Development**: No tracking occurs (by design)
2. **Production**: 
   - Set `NODE_ENV=production`
   - Deploy to Vercel or your hosting provider
   - Enable Speed Insights in Vercel Dashboard
   - Visit your site to generate events
   - Check the Speed Insights dashboard for data

## Documentation

- [Speed Insights Quickstart](https://vercel.com/docs/speed-insights/quickstart)
- [Speed Insights Package Documentation](https://vercel.com/docs/speed-insights/package)
- [Web Vitals Documentation](https://web.dev/vitals/)

## Troubleshooting

**No data appearing in dashboard?**
- Ensure Speed Insights is enabled in Vercel Dashboard
- Verify you're in production mode (`NODE_ENV=production`)
- Check that the integration code is present in your frontend
- Visit the site to generate initial data (may take a few minutes)

**Integration not working?**
- Ensure `@vercel/speed-insights` is installed
- Verify the import path matches your framework
- Check browser console for any errors
- Enable `debug: true` to see logging output

**Self-hosting (non-Vercel)?**
- Obtain a DSN from your Speed Insights configuration
- Pass the DSN to `injectSpeedInsights({ dsn: 'your-dsn' })`
