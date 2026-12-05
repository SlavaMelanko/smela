// Forwards every request to the API and vouches for the real client IP,
// which the API can't see behind Cloudflare
export default {
  fetch(request, env) {
    const url = new URL(request.url)
    url.hostname = env.ORIGIN_HOST

    const upstream = new Request(url, request)
    const clientIp = request.headers.get('CF-Connecting-IP')

    if (clientIp) {
      upstream.headers.set('X-Client-IP', clientIp)
    }

    upstream.headers.set('X-Edge-Secret', env.EDGE_SECRET)

    return fetch(upstream)
  }
}
