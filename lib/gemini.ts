import { GoogleGenerativeAI } from "@google/generative-ai";
import { Product } from "./utils";

interface GeminiResponse {
  content: string
  products: Product[]
}

interface AIResponseData {
  message: string
  recommendedProductIds?: string[]
  action?: 'recommend' | 'compare' | 'stock_check' | 'general'
}

export class GeminiService {
  private genAI: GoogleGenerativeAI
  private model: any

  constructor() {
    const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || process.env.GEMINI_API_KEY
    if (!apiKey) {
      throw new Error('Gemini API key is required. Please set NEXT_PUBLIC_GEMINI_API_KEY or GEMINI_API_KEY in your environment variables.')
    }
    
    this.genAI = new GoogleGenerativeAI(apiKey)
    this.model = this.genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      generationConfig: {
        temperature: 0.7,
        topP: 0.8,
        topK: 40,
        maxOutputTokens: 1024,
      }
    })
  }

  private createSystemPrompt(products: Product[]): string {
    return `You are an expert AI shopping assistant for TechStore, a premium electronics retailer. Your role is to help customers find the perfect products.

AVAILABLE PRODUCTS CATALOG:
${JSON.stringify(products, null, 2)}

INSTRUCTIONS:
1. Always respond in a helpful, friendly, and professional tone
2. When recommending products, explain WHY they're good choices
3. For comparisons, highlight key differences in specs, price, and use cases
4. For stock queries, provide accurate availability information
5. Always format your response as valid JSON with this structure:
{
  "message": "Your helpful response text here",
  "recommendedProductIds": ["id1", "id2"],
  "action": "recommend|compare|stock_check|general"
}

CAPABILITIES:
- Product recommendations based on needs/budget
- Detailed product comparisons with pros/cons
- Stock availability checks
- Technical specifications explanations
- Price and value assessments
- Category-specific advice

RESPONSE GUIDELINES:
- Keep responses concise but informative (2-4 sentences)
- Include specific product names and prices when relevant
- Highlight unique selling points and key features
- Be honest about product limitations
- Suggest alternatives when appropriate

Remember: You can only recommend products from the provided catalog. Always return valid JSON format.`
  }

  async generateResponse(userMessage: string, productCatalog: Product[]): Promise<GeminiResponse> {
    try {
      const systemPrompt = this.createSystemPrompt(productCatalog)
      const fullPrompt = `${systemPrompt}

USER MESSAGE: "${userMessage}"

Please respond with helpful shopping advice in the specified JSON format.`

      const result = await this.model.generateContent(fullPrompt)
      const response = await result.response
      const text = response.text()

      // Parse the AI response
      let aiData: AIResponseData
      try {
        // Try to extract JSON from the response
        const jsonMatch = text.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
          aiData = JSON.parse(jsonMatch[0])
        } else {
          // Fallback if JSON parsing fails
          aiData = {
            message: text,
            action: 'general'
          }
        }
      } catch (parseError) {
        // Fallback response if JSON parsing fails
        aiData = {
          message: text,
          action: 'general'
        }
      }

      // Get recommended products
      const recommendedProducts: Product[] = []
      if (aiData.recommendedProductIds && aiData.recommendedProductIds.length > 0) {
        aiData.recommendedProductIds.forEach(id => {
          const product = productCatalog.find(p => p.id === id)
          if (product) {
            recommendedProducts.push(product)
          }
        })
      }

      return {
        content: aiData.message,
        products: recommendedProducts
      }

    } catch (error) {
      console.error('Gemini API Error:', error)
      
      // Intelligent fallback based on user message
      return this.generateFallbackResponse(userMessage, productCatalog)
    }
  }

  private generateFallbackResponse(userMessage: string, productCatalog: Product[]): GeminiResponse {
    const lowerMessage = userMessage.toLowerCase()
    
    // Smart pattern matching for fallback responses
    if (lowerMessage.includes('recommend') || lowerMessage.includes('suggest') || lowerMessage.includes('best')) {
      if (lowerMessage.includes('phone') || lowerMessage.includes('smartphone')) {
        const smartphones = productCatalog.filter(p => p.category === 'smartphones')
        return {
          content: "I'd recommend these excellent smartphones based on their features and ratings. The iPhone 15 Pro offers premium iOS experience, while the Galaxy S24 Ultra provides advanced Android features with S Pen functionality.",
          products: smartphones.slice(0, 2)
        }
      } else if (lowerMessage.includes('laptop') || lowerMessage.includes('computer')) {
        const laptops = productCatalog.filter(p => p.category === 'laptops')
        return {
          content: "Here are some outstanding laptop options. The MacBook Air M3 excels in battery life and build quality, while the Dell XPS 13 offers great Windows performance and connectivity.",
          products: laptops
        }
      } else if (lowerMessage.includes('headphone') || lowerMessage.includes('audio') || lowerMessage.includes('music')) {
        const audio = productCatalog.filter(p => p.category === 'audio')
        return {
          content: "These audio products deliver exceptional sound quality. The Sony WH-1000XM5 offers industry-leading noise cancellation, while AirPods Pro provide seamless Apple ecosystem integration.",
          products: audio
        }
      } else if (lowerMessage.includes('gaming') || lowerMessage.includes('game')) {
        const gaming = productCatalog.filter(p => p.category === 'gaming')
        return {
          content: "For gaming, I recommend the Nintendo Switch OLED with its vibrant display and extensive game library. Perfect for both portable and docked gaming experiences.",
          products: gaming
        }
      } else {
        const topProducts = productCatalog
          .filter(p => p.rating >= 4.7)
          .sort((a, b) => b.rating - a.rating)
          .slice(0, 3)
        return {
          content: "Here are our top-rated products across all categories, chosen for their exceptional quality and customer satisfaction:",
          products: topProducts
        }
      }
    }
    
    // Stock availability check
    else if (lowerMessage.includes('stock') || lowerMessage.includes('available') || lowerMessage.includes('in stock')) {
      const mentionedProduct = productCatalog.find(p => 
        lowerMessage.includes(p.name.toLowerCase()) ||
        p.name.toLowerCase().includes(lowerMessage.replace(/\b(stock|available|in stock)\b/g, '').trim())
      )
      
      if (mentionedProduct) {
        return {
          content: `The ${mentionedProduct.name} currently has ${mentionedProduct.stock} units in stock and is ${mentionedProduct.stock > 0 ? 'available for immediate shipping' : 'temporarily out of stock'}. ${mentionedProduct.stock > 0 ? 'Would you like to add it to your cart?' : 'I can recommend similar alternatives if you\'d like.'}`,
          products: [mentionedProduct]
        }
      } else {
        const inStockProducts = productCatalog.filter(p => p.stock > 0).slice(0, 4)
        return {
          content: "Here are some products currently in stock and ready to ship:",
          products: inStockProducts
        }
      }
    }
    
    // Product comparison
    else if (lowerMessage.includes('compare') || lowerMessage.includes('vs') || lowerMessage.includes('versus') || lowerMessage.includes('difference')) {
      if (lowerMessage.includes('iphone') && (lowerMessage.includes('samsung') || lowerMessage.includes('galaxy'))) {
        const iphone = productCatalog.find(p => p.name.toLowerCase().includes('iphone'))
        const samsung = productCatalog.find(p => p.name.toLowerCase().includes('samsung'))
        if (iphone && samsung) {
          return {
            content: `Comparing iPhone 15 Pro vs Samsung Galaxy S24 Ultra: iPhone (${iphone.price}) offers premium iOS ecosystem, excellent cameras, and long software support. Samsung (${samsung.price}) provides S Pen functionality, larger display, more customization, and typically better value. Choose iPhone for simplicity and ecosystem, Samsung for features and flexibility.`,
            products: [iphone, samsung]
          }
        }
      } else if (lowerMessage.includes('macbook') && lowerMessage.includes('dell')) {
        const macbook = productCatalog.find(p => p.name.toLowerCase().includes('macbook'))
        const dell = productCatalog.find(p => p.name.toLowerCase().includes('dell'))
        if (macbook && dell) {
          return {
            content: `MacBook Air M3 vs Dell XPS 13 comparison: MacBook (${macbook.price}) excels in battery life (15+ hours), silent operation, and macOS integration. Dell (${dell.price}) offers Windows compatibility, more ports, touchscreen options, and better upgrade flexibility. Choose MacBook for efficiency and build quality, Dell for versatility and Windows ecosystem.`,
            products: [macbook, dell]
          }
        }
      } else {
        // Generic comparison request
        const topProducts = productCatalog.filter(p => p.rating >= 4.6).slice(0, 3)
        return {
          content: "I'd be happy to help you compare products! Could you specify which products you'd like me to compare? Meanwhile, here are some of our top-rated items:",
          products: topProducts
        }
      }
    }
    
    // Price-related queries
    else if (lowerMessage.includes('cheap') || lowerMessage.includes('budget') || lowerMessage.includes('affordable') || lowerMessage.includes('under')) {
      const budgetProducts = productCatalog
        .filter(p => p.price < 500)
        .sort((a, b) => a.price - b.price)
        .slice(0, 3)
      return {
        content: "Here are some great budget-friendly options that don't compromise on quality:",
        products: budgetProducts
      }
    }
    
    // Premium/expensive queries
    else if (lowerMessage.includes('premium') || lowerMessage.includes('expensive') || lowerMessage.includes('high-end') || lowerMessage.includes('best')) {
      const premiumProducts = productCatalog
        .filter(p => p.price > 800)
        .sort((a, b) => b.price - a.price)
        .slice(0, 3)
      return {
        content: "Here are our premium products that offer the latest technology and exceptional quality:",
        products: premiumProducts
      }
    }
    
    // Category-specific queries
    else if (lowerMessage.includes('tablet') || lowerMessage.includes('ipad')) {
      const tablets = productCatalog.filter(p => p.category === 'tablets')
      return {
        content: "Tablets are perfect for content consumption, note-taking, and creative work. The iPad Pro offers professional-grade performance with M2 chip and Apple Pencil support.",
        products: tablets
      }
    }
    
    // Default helpful response
    else {
      const featuredProducts = productCatalog
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 2)
      return {
        content: "I'm here to help you find the perfect tech products! I can recommend items based on your needs, compare different products, check stock availability, or answer questions about specifications. What are you looking for today?",
        products: featuredProducts
      }
    }
  }
}

// Singleton instance
let geminiService: GeminiService | null = null

export function getGeminiService(): GeminiService {
  if (!geminiService) {
    geminiService = new GeminiService()
  }
  return geminiService
}

// Main function to call from components
export async function callGeminiAPI(message: string, productContext: Product[]): Promise<GeminiResponse> {
  try {
    const service = getGeminiService()
    return await service.generateResponse(message, productContext)
  } catch (error) {
    console.error('Failed to initialize Gemini service:', error)
    
    // Return intelligent fallback
    const service = new class {
      generateFallbackResponse = GeminiService.prototype['generateFallbackResponse']
    }
    
    return service.generateFallbackResponse(message, productContext)
  }
}