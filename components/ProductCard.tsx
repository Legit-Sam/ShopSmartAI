import { Star, ShoppingCart } from 'lucide-react'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useCartStore } from '@/lib/store'
import Link from 'next/link'
import { Product } from '@/lib/utils'

interface ProductCardProps {
  product: Product
  onClick?: () => void
  showAddToCart?: boolean
}

export function ProductCard({ product, onClick, showAddToCart = true }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem)

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    addItem(product)
  }

  const CardWrapper = onClick ? 'div' : Link

  return (
    <CardWrapper 
      href={onClick ? undefined : `/product/${product.id}`}
      onClick={onClick}
      className={onClick ? 'cursor-pointer' : ''}
    >
      <Card className="h-full overflow-hidden transition-shadow hover:shadow-lg">
        <div className="aspect-square overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform hover:scale-105"
          />
        </div>
        <CardContent className="p-4">
          <div className="space-y-2">
            <Badge variant="secondary" className="text-xs">
              {product.category}
            </Badge>
            <h3 className="font-semibold line-clamp-2">{product.name}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2">
              {product.description}
            </p>
            <div className="flex items-center space-x-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm font-medium">{product.rating}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold">${product.price}</span>
              <span className="text-sm text-muted-foreground">
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
              </span>
            </div>
          </div>
        </CardContent>
        {showAddToCart && (
          <CardFooter className="p-4 pt-0">
            <Button 
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="w-full"
            >
              <ShoppingCart className="mr-2 h-4 w-4" />
              Add to Cart
            </Button>
          </CardFooter>
        )}
      </Card>
    </CardWrapper>
  )
}
