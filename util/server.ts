/** Resolve API paths against Emacs, or the page's origin in the installed UI. */
export function serverUrl(path: string): string {
  const base =
    process.env.NEXT_PUBLIC_ORG_ROAM_UI_URL ||
    (process.env.NODE_ENV === 'development' ? 'http://localhost:35901' : '')
  return `${base.replace(/\/+$/, '')}${path}`
}

/** Discover the socket on every connection attempt, including reconnections. */
export async function webSocketUrl(signal: AbortSignal): Promise<string> {
  // This version of reconnecting-websocket does not retry rejected URL providers.
  // Keep discovery pending while Emacs is unavailable, until it succeeds or closes.
  while (!signal.aborted) {
    const request = new AbortController()
    const abort = () => request.abort()
    signal.addEventListener('abort', abort)
    const timeout = setTimeout(abort, 5000)
    try {
      const response = await fetch(serverUrl('/config'), {
        signal: request.signal,
        cache: 'no-store',
      })
      if (!response.ok) throw new Error(`Server configuration: HTTP ${response.status}`)
      const { websocketPort } = await response.json()
      if (!Number.isInteger(websocketPort) || websocketPort < 1 || websocketPort > 65535) {
        throw new Error('Server configuration: invalid WebSocket port')
      }
      const url = new URL(serverUrl('/'), window.location.href)
      url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
      url.port = String(websocketPort)
      url.pathname = '/'
      url.search = ''
      url.hash = ''
      return url.href
    } catch (error) {
      if (!signal.aborted) console.error('Unable to connect to org-roam-ui; retrying.', error)
    } finally {
      clearTimeout(timeout)
      signal.removeEventListener('abort', abort)
    }
    if (signal.aborted) break
    await new Promise<void>((resolve) => {
      const done = () => {
        clearTimeout(timer)
        signal.removeEventListener('abort', done)
        resolve()
      }
      const timer = setTimeout(done, 3000)
      signal.addEventListener('abort', done, { once: true })
    })
  }
  // The caller closes the socket before aborting. The library then discards
  // this result without opening a connection or rejecting its URL promise.
  return ''
}
