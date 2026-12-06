import { useEffect } from 'react'

export default function useBodyClass(className) {
  useEffect(() => {
    const prev = document.body.className
    document.body.className = className || ''
    return () => { document.body.className = prev }
  }, [className])
}
