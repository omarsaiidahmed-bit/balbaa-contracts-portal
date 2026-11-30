import { createClient } from '@supabase/supabase-js'

const url = 'https://ixrazdugsufeozazrfiq.supabase.co'
const key = 'sb_publishable_VWr8yddhoS0KXohjKFx9pw_pgKp1G-m'

export const supabase = createClient(url, key, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})