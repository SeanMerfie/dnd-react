import type { APIRoute } from 'astro';

export const GET: APIRoute = async () => {
  const clientId = import.meta.env.MMF_CLIENT_ID;
  const redirectUri = import.meta.env.MMF_REDIRECT_URI;

  if (!clientId || !redirectUri) {
    return new Response('Missing MMF_CLIENT_ID or MMF_REDIRECT_URI environment variables', {
      status: 500,
    });
  }

  // Generate a random state for CSRF protection
  const state = crypto.randomUUID();

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'token', // Implicit flow - returns access_token directly
    state: state,
  });

  const authorizeUrl = `https://auth.myminifactory.com/web/authorize?${params.toString()}`;

  return Response.redirect(authorizeUrl, 302);
};
