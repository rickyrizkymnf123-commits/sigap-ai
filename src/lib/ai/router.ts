import { GoogleGenerativeAI } from "@google/generative-ai"
import { decrypt } from "../crypto"
import { createClient } from "../supabase/server"

export async function callAI({
  model = "gemini-1.5-flash",
  systemPrompt,
  messages,
  userId
}: {
  model: string
  systemPrompt?: string
  messages: { role: "user" | "assistant"; content: string }[]
  userId: string
}): Promise<string> {
  const provider = model.startsWith("gpt") 
    ? "openai" 
    : model.startsWith("claude") 
      ? "anthropic" 
      : "gemini"

  const supabase = createClient()
  let apiKey = ""

  try {
    const { data: keyData } = await supabase
      .from("api_keys")
      .select("encrypted_key, iv")
      .eq("user_id", userId)
      .eq("model_provider", provider)
      .eq("is_active", true)
      .maybeSingle()

    if (keyData?.encrypted_key && keyData?.iv) {
      apiKey = decrypt(keyData.encrypted_key, keyData.iv)
    }
  } catch (err) {
    console.warn("Failed to retrieve custom API key:", err)
  }

  // Fallback to platform keys
  if (!apiKey) {
    if (provider === "openai") {
      apiKey = process.env.OPENAI_API_KEY || ""
    } else if (provider === "anthropic") {
      apiKey = process.env.ANTHROPIC_API_KEY || ""
    } else {
      apiKey = process.env.GEMINI_API_KEY || ""
    }
  }

  const isMock = !apiKey || apiKey.startsWith("your-") || apiKey.includes("placeholder") || process.env.NEXT_PUBLIC_SUPABASE_URL?.includes("placeholder")

  if (isMock) {
    // Return a simulated response that degrades gracefully
    console.log(`[AI MOCK ROUTER] Calling mock for model=${model}, provider=${provider}`)
    const lastUserMessage = [...messages].reverse().find(m => m.role === "user")?.content || ""
    
    // Simulate smart responses based on keywords
    let reply = `[Simulasi ${model}] Halo! Ini adalah respons otomatis simulasi dari asisten AI Anda.`
    const promptLower = lastUserMessage.toLowerCase()
    
    if (promptLower.includes("harga") || promptLower.includes("berapa")) {
      reply = `[Simulasi ${model}] Tentu, untuk harga produk kami berkisar antara Rp 50.000 hingga Rp 250.000 tergantung tipe yang Anda pilih. Ada tipe tertentu yang Anda minati?`
    } else if (promptLower.includes("ready") || promptLower.includes("stok")) {
      reply = `[Simulasi ${model}] Stok produk kami selalu terupdate secara realtime Kak. Sebagian besar item ready stock dan siap dikirim hari ini!`
    } else if (promptLower.includes("kirim") || promptLower.includes("ongkir")) {
      reply = `[Simulasi ${model}] Kami mendukung pengiriman ke seluruh Indonesia menggunakan JNE, J&T, dan SiCepat. Hubungi kami dengan alamat Anda untuk estimasi ongkir.`
    } else if (systemPrompt) {
      // If there is a system prompt, we can adapt the response slightly
      if (systemPrompt.toLowerCase().includes("batik")) {
        reply = `[Simulasi ${model}] Halo! Terima kasih telah menghubungi Toko Batik kami. Ada koleksi batik modern atau tradisional yang ingin Anda lihat?`
      } else if (systemPrompt.toLowerCase().includes("hijab") || systemPrompt.toLowerCase().includes("gamis")) {
        reply = `[Simulasi ${model}] Assalamualaikum! Selamat datang di butik muslimah kami. Semua koleksi gamis dan hijab kami menggunakan bahan premium yang adem.`
      }
    }
    
    // Add brief artificial delay
    await new Promise(resolve => setTimeout(resolve, 800))
    return reply
  }

  // Real API calls
  if (provider === "gemini") {
    try {
      const genAI = new GoogleGenerativeAI(apiKey)
      // Use the gemini model mapping
      const actualModel = model.includes("gemini") ? model : "gemini-1.5-flash"
      const aiModel = genAI.getGenerativeModel({
        model: actualModel,
        systemInstruction: systemPrompt,
      })

      // Convert history (Gemini SDK uses { role: 'user' | 'model', parts: [{ text: string }] })
      // Make sure the roles alternate properly or just feed them as history
      const contents = messages.map(m => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }]
      }))

      const result = await aiModel.generateContent({
        contents,
      })
      
      return result.response.text()
    } catch (err: any) {
      console.error("Gemini API error:", err)
      throw new Error(`Gemini API error: ${err?.message || err}`)
    }
  }

  if (provider === "openai") {
    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: model.includes("gpt") ? model : "gpt-4o-mini",
          messages: [
            ...(systemPrompt ? [{ role: "system", content: systemPrompt }] : []),
            ...messages.map(m => ({ role: m.role, content: m.content }))
          ]
        })
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData?.error?.message || `HTTP ${response.status}`)
      }

      const data = await response.json()
      return data.choices[0].message.content || ""
    } catch (err: any) {
      console.error("OpenAI API error:", err)
      throw new Error(`OpenAI API error: ${err?.message || err}`)
    }
  }

  if (provider === "anthropic") {
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01"
        },
        body: JSON.stringify({
          model: model.includes("claude") ? model : "claude-3-5-sonnet-20241022",
          max_tokens: 1024,
          system: systemPrompt,
          messages: messages.map(m => ({ role: m.role, content: m.content }))
        })
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData?.error?.message || `HTTP ${response.status}`)
      }

      const data = await response.json()
      return data.content[0].text || ""
    } catch (err: any) {
      console.error("Anthropic API error:", err)
      throw new Error(`Anthropic API error: ${err?.message || err}`)
    }
  }

  throw new Error(`Unsupported provider for model: ${model}`)
}
