// app/api/models/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function GET(req: NextRequest) {
  const apiKey = req.headers.get('x-gemini-key');
  if (!apiKey) return NextResponse.json({ error: "Key required" }, { status: 401 });

  try {
    // Kita gunakan fetch manual ke endpoint Google karena SDK 
    // terkadang membatasi list model di sisi client
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    const data = await response.json();
    
    // Filter hanya model yang mendukung pemrosesan gambar (vision)
    const visionModels = data.models.filter((m: any) => 
      m.supportedGenerationMethods.includes("generateContent") && 
      m.name.includes("gemini")
    );

    return NextResponse.json({ models: visionModels });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}