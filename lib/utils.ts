import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// lib/types.ts
export interface Product {
  id: string
  name: string
  description: string
  price: number
  category: string
  image: string
  stock: number
  rating: number
  specs?: Record<string, string>
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface Message {
  id: string
  content: string
  isUser: boolean
  timestamp: Date
  products?: Product[]
}