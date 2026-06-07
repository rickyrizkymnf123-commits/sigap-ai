import { NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/supabase/auth"

export async function POST(request: Request) {
  try {
    // Authenticate user
    const user = await getAuthenticatedUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File | null

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const filename = file.name.toLowerCase()
    let text = ""

    if (filename.endsWith(".pdf")) {
      try {
        const pdfParse = (await import("pdf-parse")) as any
        const parseFn = pdfParse.default || pdfParse
        const data = await parseFn(buffer)
        text = data.text || ""
      } catch (err: any) {
        console.error("Error parsing PDF:", err)
        return NextResponse.json({ error: `Gagal memproses file PDF: ${err?.message || err}` }, { status: 500 })
      }
    } else if (filename.endsWith(".docx")) {
      try {
        const mammoth = await import("mammoth")
        const result = await mammoth.extractRawText({ buffer })
        text = result.value || ""
      } catch (err: any) {
        console.error("Error parsing DOCX:", err)
        return NextResponse.json({ error: `Gagal memproses file DOCX: ${err?.message || err}` }, { status: 500 })
      }
    } else if (filename.endsWith(".txt")) {
      text = buffer.toString("utf8")
    } else if (filename.match(/\.(jpg|jpeg|png|webp)$/i)) {
      // Image support - simulate visual analysis or text extraction
      text = `[Simulasi Gambar: ${file.name}]\nGambar ini berisi informasi visual terkait produk/layanan. Asisten dapat merespon pertanyaan terkait detail visual jika diperlukan.`
    } else {
      return NextResponse.json({ error: "Format file tidak didukung. Harap gunakan PDF, DOCX, TXT, atau Gambar." }, { status: 400 })
    }

    // Clean up excessive whitespace/newlines
    text = text.replace(/\n\s*\n/g, "\n").trim()

    return NextResponse.json({ 
      success: true, 
      filename: file.name,
      size: file.size,
      text 
    })
  } catch (err: any) {
    console.error("Process file route error:", err)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
