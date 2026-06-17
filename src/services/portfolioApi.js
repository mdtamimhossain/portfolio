const API_BASE_URL = import.meta.env.VITE_PORTFOLIO_API_BASE_URL || 'http://13.49.241.90/api'

export async function askPortfolioAssistant({ question, history = [] }) {
  const body = await requestJson(`${API_BASE_URL}/portfolio/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, history }),
  }, 'Portfolio assistant')

  return body
}

export async function getPortfolioStatus() {
  return requestJson(`${API_BASE_URL}/portfolio/status`, {}, 'Portfolio knowledge base')
}

async function requestJson(url, options, label) {
  let response

  try {
    response = await fetch(url, options)
  } catch {
    throw new Error(`${label} API is not reachable. Check that the cloud backend is running and restart the portfolio dev server.`)
  }

  const text = await response.text()
  const body = parseJson(text)

  if (!response.ok) {
    throw new Error(body?.detail || `${label} returned HTTP ${response.status}. Check the cloud backend and Vite proxy.`)
  }

  if (!body) {
    throw new Error(`${label} returned an invalid response. Check that /api is proxying to the cloud FastAPI backend.`)
  }

  return body
}

function parseJson(text) {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}
