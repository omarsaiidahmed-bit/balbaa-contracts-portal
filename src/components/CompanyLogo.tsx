import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

interface CompanyLogoProps {
  logoPath: string | null
  companyName: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeMap = {
  sm: 'w-7 h-7 text-xs',
  md: 'w-12 h-12 text-lg',
  lg: 'w-16 h-16 text-2xl',
}

const logoCache = new Map<string, { url: string; expiresAt: number }>()
const pendingRequests = new Map<string, Promise<string | null>>()

async function getLogoUrl(path: string): Promise<string | null> {
  const cached = logoCache.get(path)

  if (cached && cached.expiresAt > Date.now()) {
    return cached.url
  }

  const pending = pendingRequests.get(path)
  if (pending) return pending

  const request = (async () => {
    try {
      const { data, error } = await supabase.storage
        .from('contracts-logos')
        .createSignedUrl(path, 3600)

      if (error || !data?.signedUrl) return null

      logoCache.set(path, {
        url: data.signedUrl,
        expiresAt: Date.now() + 55 * 60 * 1000,
      })

      return data.signedUrl
    } catch {
      return null
    }
  })()

  pendingRequests.set(path, request)

  try {
    return await request
  } finally {
    pendingRequests.delete(path)
  }
}

export default function CompanyLogo({
  logoPath,
  companyName,
  size = 'md',
  className = '',
}: CompanyLogoProps) {
  const [url, setUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(!!logoPath)
  const [error, setError] = useState(false)

  useEffect(() => {
    let cancelled = false

    setUrl(null)
    setError(false)
    setLoading(!!logoPath)

    if (!logoPath) {
      setLoading(false)
      setError(true)
      return
    }

    getLogoUrl(logoPath).then(result => {
      if (cancelled) return

      if (result) {
        setUrl(result)
      } else {
        setError(true)
      }

      setLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [logoPath])

  const baseClasses = `${sizeMap[size]} rounded-xl flex items-center justify-center font-black overflow-hidden shrink-0 transition-all ${className}`

  if (error || !logoPath) {
    return (
      <div className={`${baseClasses} bg-gradient-to-br from-balbaa-primary to-balbaa-secondary text-white shadow-lg shadow-balbaa-secondary/30`}>
        {companyName.charAt(0).toUpperCase()}
      </div>
    )
  }

  if (loading) {
    return (
      <div className={`${baseClasses} bg-slate-100 animate-pulse`}>
        <div className="w-1/2 h-1/2 rounded-full bg-slate-200" />
      </div>
    )
  }

  return (
    <div className={`${baseClasses} bg-white border border-slate-200/60 shadow-sm p-1`}>
      <img
        src={url!}
        alt={companyName}
        className="w-full h-full object-contain"
        draggable={false}
      />
    </div>
  )
}
