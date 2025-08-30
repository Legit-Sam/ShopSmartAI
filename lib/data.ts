import { Product } from './types'

export const products: Product[] = [
  {
    id: "1",
    name: "iPhone 15 Pro",
    description: "The latest iPhone with titanium design and A17 Pro chip",
    price: 999,
    category: "smartphones",
    image: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500&h=500&fit=crop",
    stock: 25,
    rating: 4.8,
    specs: {
      "Display": "6.1-inch Super Retina XDR",
      "Chip": "A17 Pro",
      "Storage": "128GB",
      "Camera": "48MP Main"
    }
  },
  {
    id: "2",
    name: "Samsung Galaxy S24 Ultra",
    description: "Premium Android phone with S Pen and AI features",
    price: 1199,
    category: "smartphones",
    image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500&h=500&fit=crop",
    stock: 15,
    rating: 4.7,
    specs: {
      "Display": "6.8-inch Dynamic AMOLED 2X",
      "Chip": "Snapdragon 8 Gen 3",
      "Storage": "256GB",
      "Camera": "200MP Main"
    }
  },
  {
    id: "3",
    name: "MacBook Air M3",
    description: "Ultra-thin laptop with M3 chip and all-day battery life",
    price: 1099,
    category: "laptops",
    image: "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=500&h=500&fit=crop",
    stock: 12,
    rating: 4.9,
    specs: {
      "Chip": "Apple M3",
      "Memory": "8GB",
      "Storage": "256GB SSD",
      "Display": "13.6-inch Liquid Retina"
    }
  },
  {
    id: "4",
    name: "Dell XPS 13",
    description: "Premium Windows ultrabook with InfinityEdge display",
    price: 899,
    category: "laptops",
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&h=500&fit=crop",
    stock: 8,
    rating: 4.6,
    specs: {
      "Processor": "Intel Core i7-1355U",
      "Memory": "16GB",
      "Storage": "512GB SSD",
      "Display": "13.4-inch FHD+"
    }
  },
  {
    id: "5",
    name: "Sony WH-1000XM5",
    description: "Industry-leading noise canceling wireless headphones",
    price: 399,
    category: "audio",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop",
    stock: 30,
    rating: 4.8,
    specs: {
      "Noise Cancelling": "Yes",
      "Battery Life": "30 hours",
      "Driver": "30mm",
      "Connectivity": "Bluetooth 5.2"
    }
  },
  {
    id: "6",
    name: "AirPods Pro (2nd Gen)",
    description: "Wireless earbuds with active noise cancellation",
    price: 249,
    category: "audio",
    image: "https://images.unsplash.com/photo-1606220945770-b5b6c2c12bf0?w=500&h=500&fit=crop",
    stock: 45,
    rating: 4.7,
    specs: {
      "Noise Cancelling": "Yes",
      "Battery Life": "6 hours (30 with case)",
      "Chip": "H2",
      "Connectivity": "Bluetooth 5.3"
    }
  },
  {
    id: "7",
    name: "iPad Pro 12.9\"",
    description: "Professional tablet with M2 chip and Liquid Retina XDR display",
    price: 1099,
    category: "tablets",
    image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500&h=500&fit=crop",
    stock: 18,
    rating: 4.8,
    specs: {
      "Chip": "Apple M2",
      "Display": "12.9-inch Liquid Retina XDR",
      "Storage": "128GB",
      "Camera": "12MP Wide"
    }
  },
  {
    id: "8",
    name: "Nintendo Switch OLED",
    description: "Gaming console with vibrant OLED screen",
    price: 349,
    category: "gaming",
    image: "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=500&h=500&fit=crop",
    stock: 22,
    rating: 4.6,
    specs: {
      "Display": "7-inch OLED",
      "Storage": "64GB",
      "Battery": "4.5-9 hours",
      "Connectivity": "Wi-Fi, Bluetooth"
    }
  }
]

export const categories = [
  { value: "all", label: "All Categories" },
  { value: "smartphones", label: "Smartphones" },
  { value: "laptops", label: "Laptops" },
  { value: "audio", label: "Audio" },
  { value: "tablets", label: "Tablets" },
  { value: "gaming", label: "Gaming" }
]
