import { Router } from 'express';
import { googleCalendarService } from '../services/googleCalendar';

const router = Router();

// Get Google OAuth URL
router.get('/google/url', (req, res) => {
  try {
    const authUrl = googleCalendarService.getAuthUrl();
    res.json({ authUrl });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate auth URL' });
  }
});

// Handle Google OAuth callback
router.get('/google/callback', async (req, res) => {
  try {
    const { code } = req.query;

    if (!code || typeof code !== 'string') {
      return res.status(400).json({ error: 'Authorization code is required' });
    }

    const tokens = await googleCalendarService.getTokenFromCode(code);

    // Redirect to frontend with success message
    res.send(`
      <html>
        <body>
          <h1>Authentication Successful!</h1>
          <p>You can now close this window and return to the application.</p>
          <script>
            window.close();
          </script>
        </body>
      </html>
    `);
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to authenticate'
    });
  }
});

// Check authentication status
router.get('/status', async (req, res) => {
  try {
    const hasToken = await googleCalendarService.loadStoredTokens();
    res.json({ authenticated: hasToken });
  } catch (error) {
    res.json({ authenticated: false });
  }
});

export default router;
