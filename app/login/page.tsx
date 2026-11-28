'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const router = useRouter()

  async function signUp() {
    const { error } = await supabase.auth.signUp({ email, password })
    setMsg(error ? error.message : 'Account created! You can log in now.')
  }

  async function signIn() {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setMsg(error.message)
    else router.push('/')
  }

  return (
    <main className="max-w-sm mx-auto mt-20 flex flex-col gap-3">
      <h1 className="text-2xl font-bold">Login / Sign up</h1>
      <input className="border p-2 rounded" placeholder="Email"
        value={email} onChange={e => setEmail(e.target.value)} />
      <input className="border p-2 rounded" type="password" placeholder="Password (min 6 chars)"
        value={password} onChange={e => setPassword(e.target.value)} />
      <button onClick={signIn} className="bg-black text-white p-2 rounded">Log in</button>
      <button onClick={signUp} className="border p-2 rounded">Sign up</button>
      {msg && <p className="text-sm text-red-600">{msg}</p>}
    </main>
  )
}