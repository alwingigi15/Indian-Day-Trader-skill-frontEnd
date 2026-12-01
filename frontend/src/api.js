// How the website talks to the Python server (backend/server.py).

async function call(url, options) {
  let res
  try {
    res = await fetch(url, options)
  } catch {
    throw new Error('Cannot reach the Python server. Start it with: python backend/server.py')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    // the dev proxy answers 5xx with no JSON when the Python server is not running
    if (res.status >= 500 && !data.error) {
      throw new Error('Cannot reach the Python server. Start it with: python backend/server.py')
    }
    throw new Error(data.error || `Server error ${res.status}`)
  }
  return data
}

export const getSteps = () => call('/api/steps')
export const getFiles = () => call('/api/files')
export const getStatus = () => call('/api/status')
export const getInfo = () => call('/api/info')
export const runStep = (id, params = {}) =>
  call(`/api/run/${id}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  })
