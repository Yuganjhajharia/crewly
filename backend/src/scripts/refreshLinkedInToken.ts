/**
 * LinkedIn tokens expire every 60 days.
 * Run `npm run linkedin:remind` to see renewal instructions.
 */

const CLIENT_ID = process.env.LINKEDIN_CLIENT_ID || '865p22vui7z5jl';

console.log(`
============================================================
  LinkedIn Token Renewal — Manual Steps (every 60 days)
============================================================

Your LinkedIn access token expires every 60 days.
To get a new token, follow these steps in Postman:

1. Open Postman → New Request → Authorization tab
   Type: OAuth 2.0

2. Fill in:
   - Grant Type:        Authorization Code
   - Auth URL:          https://www.linkedin.com/oauth/v2/authorization
   - Token URL:         https://www.linkedin.com/oauth/v2/accessToken
   - Client ID:         ${CLIENT_ID}
   - Client Secret:     (from backend/.env → LINKEDIN_CLIENT_SECRET)
   - Scope:             openid profile w_member_social
   - Redirect URI:      https://oauth.pstmn.io/v1/callback

3. Click "Get New Access Token" → sign in with your LinkedIn account
   → "Use Token"

4. Copy the new access_token value

5. Update LINKEDIN_ACCESS_TOKEN in backend/.env

6. Restart the backend server

Next renewal due: ~60 days from when your current token was issued.
============================================================
`);
