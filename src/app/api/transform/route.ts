// api/transform/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: NextRequest) {
  try {
    const apiKey = req.headers.get('x-gemini-key');
    const formData = await req.formData();
    
    // Ambil nama model dari form data
    const modelName = formData.get('modelName') as string || "gemini-1.5-flash";

    // PERBAIKAN: SDK Google Generative AI biasanya hanya butuh ID-nya saja, 
    // bukan path lengkapnya. Kita hapus "models/" jika ada.
    const cleanModelName = modelName.replace("models/", "");

    if (!apiKey) return NextResponse.json({ error: "API Key missing" }, { status: 401 });

    const genAI = new GoogleGenerativeAI(apiKey);
    
    // Gunakan nama model yang sudah dibersihkan
    const model = genAI.getGenerativeModel({ model: cleanModelName });

    const file = formData.get('image') as Blob;
    const arrayBuffer = await file.arrayBuffer();
    const base64Data = Buffer.from(arrayBuffer).toString('base64');

    const prompt = "Transform this image into a description.";

    const result = await model.generateContent([
      prompt,
      { inlineData: { data: base64Data, mimeType: file.type } }
    ]);

    return NextResponse.json({ description: result.response.text() });
  } catch (error: any) {
    // Berikan log yang lebih detail di terminal untuk debugging
    console.error("Gemini Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}