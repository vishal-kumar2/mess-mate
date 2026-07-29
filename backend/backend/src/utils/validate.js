// utils/validateEmail.js
const COLLEGE_DOMAIN = '@bitmesra.ac.in'

export function isCollegeEmail(email) {
  if (typeof email !== 'string') return false
  const normalized = email.trim().toLowerCase()
  // must end exactly with the domain, not just "contain" it
  return normalized.endsWith(COLLEGE_DOMAIN) &&
         normalized.length > COLLEGE_DOMAIN.length
}