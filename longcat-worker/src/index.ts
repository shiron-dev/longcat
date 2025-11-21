/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Bind resources to your worker in `wrangler.jsonc`. After adding bindings, a type definition for the
 * `Env` object can be regenerated with `npm run cf-typegen`.
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */

const imageMap: { [key: number]: string } = {
  1: 'data01.png',
  2: 'data02.png',
  3: 'data03.png',
};

export default {
  async fetch(request, env, ctx): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname;

    if (pathname.startsWith('/long')) {
      const match = pathname.match(/long(o*)cat/);
      if (match) {
        const oCount = match[1].length;
        const imageName = imageMap[Math.min(oCount, 3)] || 'data01.png';
        const imagePath = `imgs/${imageName}`;

        try {
          const imageResponse = await fetch(new URL(imagePath, request.url).toString());
          if (!imageResponse.ok) {
            throw new Error(`Failed to fetch image: ${imagePath}`);
          }
          const imageBody = await imageResponse.arrayBuffer();

          return new Response(imageBody, {
            headers: { 'Content-Type': 'image/png' },
          });
        } catch (error) {
          console.error(error);
          return new Response('Internal Server Error', { status: 500 });
        }
      }
    }

    switch (pathname) {
      case '/message':
        return new Response('Hello, World!');
      case '/random':
        return new Response(crypto.randomUUID());
      default:
        return new Response('Not Found', { status: 404 });
    }
  },
} satisfies ExportedHandler<Env>;
