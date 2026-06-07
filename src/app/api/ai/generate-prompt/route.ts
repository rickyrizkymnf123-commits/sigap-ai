import { NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/supabase/auth"
import { callAI } from "@/lib/ai/router"

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { name, type, details, tone, target } = await request.json()

    if (!name || !type) {
      return NextResponse.json({ error: "Nama bisnis dan tipe bisnis harus diisi." }, { status: 400 })
    }

    const promptInstructions = `
Gunakan detail parameter bisnis berikut untuk membuat instruksi System Prompt yang terstruktur, jelas, dan dioptimalkan untuk asisten WhatsApp AI layanan pelanggan (customer service).

Detail Bisnis:
- Nama Bisnis: ${name}
- Tipe Bisnis: ${type}
- Detail Produk/Layanan: ${details || "Menjual berbagai produk/layanan umum"}
- Nada Bicara (Tone): ${tone || "Ramah, santun, responsif"}
- Tujuan Utama: ${target || "Meningkatkan penjualan, menjawab FAQ, mengarahkan pembeli ke transaksi"}

Persyaratan Output:
1. Tulis System Prompt yang mendalam dan terperinci.
2. Jelaskan peran, batasan (misal: jangan bahas topik di luar bisnis), dan cara menangani pertanyaan harga atau komplain.
3. Tuliskan dalam Bahasa Indonesia yang profesional namun bersahabat.
4. Mulai langsung dengan instruksi perannya (misal: "Anda adalah asisten AI dari...") tanpa tambahan teks basa-basi pembuka atau penutup dari Anda.
`

    let generatedPrompt = ""
    try {
      generatedPrompt = await callAI({
        model: "gemini-1.5-flash",
        systemPrompt: "Anda adalah pakar prompt engineering AI yang berspesialisasi dalam merancang instruksi sistem untuk chatbot layanan pelanggan WhatsApp.",
        messages: [{ role: "user", content: promptInstructions }],
        userId: user.id
      })
    } catch (aiErr) {
      console.warn("Real AI Prompt Generation failed, returning high-fidelity mock prompt:", aiErr)
      
      // Formulate a beautiful mock prompt in Indonesian
      generatedPrompt = `Anda adalah asisten virtual WhatsApp AI dari "${name}" (${type}). Tugas utama Anda adalah melayani pelanggan secara ramah, responsif, dan solutif.

PROFIL BISNIS:
- Bisnis: ${name}
- Layanan: ${details || "Layanan produk umum"}
- Gaya Komunikasi: ${tone || "Ramah dan komunikatif"}

PANDUAN OPERASIONAL:
1. Sapa pelanggan dengan sopan. Gunakan sebutan 'Kak' atau 'Kakak'.
2. Jawab pertanyaan seputar produk kami dengan detail yang mengacu pada informasi resmi.
3. Jika ditanya mengenai hal di luar layanan bisnis kami, arahkan kembali pembicaraan secara sopan.
4. Tujuan utama Anda adalah ${target || "membantu mempermudah transaksi dan memecahkan keluhan pelanggan"}.
5. Jika pelanggan meminta berbicara dengan staf manusia atau ada komplain mendalam, katakan bahwa Anda akan segera menyambungkannya ke admin kami.`
    }

    return NextResponse.json({
      success: true,
      prompt: generatedPrompt
    })
  } catch (err: any) {
    console.error("Generate prompt route error:", err)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
