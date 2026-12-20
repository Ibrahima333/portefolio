import { siGithub } from 'simple-icons'

// GitHub: official mark (Simple Icons). LinkedIn is no longer in that library,
// so it is drawn as its well-known "in" badge on LinkedIn blue.
export default function SocialIcon({ name, size = 18 }) {
  const key = name.toLowerCase()
  if (key === 'github') {
    return (
      <svg className="social-ico" width={size} height={size} viewBox="0 0 24 24" aria-hidden focusable="false">
        <path d={siGithub.path} fill="currentColor" />
      </svg>
    )
  }
  if (key === 'linkedin') {
    return (
      <svg className="social-ico" width={size} height={size} viewBox="0 0 24 24" aria-hidden focusable="false">
        <rect width="24" height="24" rx="4.5" fill="#0A66C2" />
        <text x="12" y="17.6" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontSize="15" fill="#fff">in</text>
      </svg>
    )
  }
  return null
}
