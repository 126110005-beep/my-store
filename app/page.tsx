'use client'
import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import type { User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'

type Product = { id: number; user_id: string; name: string; price: number }

export default function Home() {
  const [user, setUser] = useState<User | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [loadError, setLoadError] = useState('')

  async function load() {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) {
      setLoadError(error.message)
      setProducts([])
    } else {
      setLoadError('')
      setProducts(data ?? [])
    }
  }

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) =>
      setUser(session?.user ?? null)
    )
    queueMicrotask(load)
    return () => sub.subscription.unsubscribe()
  }, [])

  async function addProduct(e: FormEvent) {
    e.preventDefault()
    if (!user) return
    const { error } = await supabase
      .from('products')
      .insert({ name, price: Number(price), user_id: user.id })
    if (error) return alert(error.message)
    setName('')
    setPrice('')
    load()
  }

  async function remove(id: number) {
    const { error } = await supabase.from('products').delete().eq('id', id)
    if (error) alert(error.message)
    load()
  }

  return (
    <main className="max-w-2xl mx-auto p-6">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">My Store</h1>
        {user ? (
          <div className="flex gap-3 items-center text-sm">
            <span>{user.email}</span>
            <button onClick={() => supabase.auth.signOut()} className="border px-3 py-1 rounded">
              Log out
            </button>
          </div>
        ) : (
          <Link href="/login" className="bg-black text-white px-3 py-1 rounded">Log in</Link>
        )}
      </header>

      {user && (
        <form onSubmit={addProduct} className="flex gap-2 mb-6">
          <input className="border p-2 rounded flex-1" placeholder="Product name"
            value={name} onChange={e => setName(e.target.value)} required />
          <input className="border p-2 rounded w-28" type="number" step="0.01" min="0"
            placeholder="Price" value={price} onChange={e => setPrice(e.target.value)} required />
          <button className="bg-black text-white px-4 rounded">Add</button>
        </form>
      )}

      {loadError && (
        <p className="mb-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          Could not load products: {loadError}
        </p>
      )}

      <ul className="grid gap-3">
        {products.map(p => (
          <li key={p.id} className="border rounded p-4 flex justify-between items-center">
            <div>
              <p className="font-semibold">{p.name}</p>
              <p className="text-gray-500">₹{p.price}</p>
            </div>
            {user?.id === p.user_id && (
              <button onClick={() => remove(p.id)} className="text-red-600 text-sm">Delete</button>
            )}
          </li>
        ))}
        {products.length === 0 && <p className="text-gray-500">No products yet.</p>}
      </ul>
    </main>
  )
}