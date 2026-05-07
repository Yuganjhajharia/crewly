const LINKEDIN_ACCESS_TOKEN = process.env.LINKEDIN_ACCESS_TOKEN;
const LINKEDIN_USER_ID = process.env.LINKEDIN_USER_ID;

export async function postToLinkedIn(text: string): Promise<void> {
  if (!LINKEDIN_ACCESS_TOKEN || !LINKEDIN_USER_ID) {
    console.warn('[linkedin] Missing credentials — skipping LinkedIn post');
    return;
  }

  try {
    const body = {
      author: `urn:li:person:${LINKEDIN_USER_ID}`,
      lifecycleState: 'PUBLISHED',
      specificContent: {
        'com.linkedin.ugc.ShareContent': {
          shareCommentary: { text },
          shareMediaCategory: 'NONE',
        },
      },
      visibility: {
        'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC',
      },
    };

    const response = await fetch('https://api.linkedin.com/v2/ugcPosts', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${LINKEDIN_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
        'X-Restli-Protocol-Version': '2.0.0',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[linkedin] Post failed (${response.status}):`, errorText);
    } else {
      console.log('[linkedin] Post published successfully');
    }
  } catch (err) {
    console.error('[linkedin] Error posting to LinkedIn:', err);
  }
}
