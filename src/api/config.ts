/** Which side answers the API calls — set in `.env` (see `.env.example`). */
export const API_MODE: 'mock' | 'http' = import.meta.env.VITE_API_MODE === 'http' ? 'http' : 'mock'

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4010'
