"use client"

import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useChatStore } from '@/lib/store'
import { ProductCard } from './ProductCard'
import { products } from '@/lib/data'
import { callGeminiAPI } from '@/lib/gemini'

interface ChatAssistantProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ChatAssistant({ open, onOpenChange }: ChatAssistantProps) {
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { messages, addMessage } = useChatStore()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Call Gemini API to generate response
  const generateAIResponse = async (userMessage: string) => {
    try {
      // Call the Gemini API with the user's message and product catalog
      const response = await callGeminiAPI(userMessage, products)
      
      return {
        content: response.content,
        products: response.products
      }
    } catch (error) {
      console.error('Error calling Gemini API:', error)
      
      // Fallback response in case of API error
      return {
        content: "I'm having trouble connecting to the AI assistant at the moment. Please try again in a moment.",
        products: []
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage = input.trim()
    setInput('')
    setIsLoading(true)

    // Add user message
    addMessage({
      content: userMessage,
      isUser: true
    })

    try {
      // Generate AI response
      const response = await generateAIResponse(userMessage)
      
      // Add AI response
      addMessage({
        content: response.content,
        isUser: false,
        products: response.products
      })
    } catch (error) {
      addMessage({
        content: "I'm sorry, I'm having trouble responding right now. Please try again.",
        isUser: false
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl h-[600px] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Bot className="h-5 w-5" />
            <span>AI Shopping Assistant</span>
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
          {messages.length === 0 && (
            <div className="text-center text-muted-foreground py-8">
              <Bot className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
              <p>Hello! I'm your AI shopping assistant.</p>
              <p className="text-sm">Ask me about products, comparisons, or stock availability!</p>
            </div>
          )}
          
          {messages.map((message) => (
            <div key={message.id} className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex max-w-[80%] ${message.isUser ? 'flex-row-reverse' : 'flex-row'} items-start space-x-2`}>
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  message.isUser ? 'bg-primary text-primary-foreground ml-2' : 'bg-secondary mr-2'
                }`}>
                  {message.isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>
                <div className="space-y-2">
                  <Card className={message.isUser ? 'bg-primary text-primary-foreground' : ''}>
                    <CardContent className="p-3">
                      <p className="text-sm">{message.content}</p>
                    </CardContent>
                  </Card>
                  
                  {message.products && message.products.length > 0 && (
                    <div className="grid gap-2 max-w-sm">
                      {message.products.map((product: any) => (
                        <div key={product.id} className="scale-95">
                          <ProductCard 
                            product={product} 
                            onClick={() => onOpenChange(false)}
                            showAddToCart={true}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start">
              <div className="flex items-start space-x-2">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                  <Bot className="h-4 w-4" />
                </div>
                <Card>
                  <CardContent className="p-3">
                    <div className="flex items-center space-x-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="text-sm">Thinking...</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
        
        <form onSubmit={handleSubmit} className="flex space-x-2 pt-4 border-t">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about products, comparisons, stock..."
            disabled={isLoading}
            className="flex-1"
          />
          <Button type="submit" disabled={isLoading || !input.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}