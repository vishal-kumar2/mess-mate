import { useState, useEffect } from 'react'
export default function useIsMobile(bp = 768) {
  const [is, setIs] = useState(() => window.innerWidth < bp)
  useEffect(() => {
    const h = () => setIs(window.innerWidth < bp)
    window.addEventListener('resize', h)
    return () => window.removeEventListener('resize', h)
  }, [bp])
  return is
}
