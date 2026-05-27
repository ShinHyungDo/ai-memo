'use server'

import { GoogleGenAI } from '@google/genai'
import { revalidatePath } from 'next/cache'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { SummarizeErrorResponse, SummarizeResponse } from '@/types/memo'

const GEMINI_MODEL = 'gemini-2.5-flash-lite'

export async function summarizeMemoAction(
  memoId: string,
  title: string,
  content: string
): Promise<SummarizeResponse | SummarizeErrorResponse> {
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey) {
    return { error: 'Gemini API 키가 설정되지 않았습니다.' }
  }

  const trimmedTitle = title.trim()
  const trimmedContent = content.trim()

  if (!trimmedTitle || !trimmedContent) {
    return { error: '요약할 제목과 내용이 필요합니다.' }
  }

  const prompt = `다음 메모를 한국어로 3~4문장으로 핵심만 간결하게 요약해 주세요.
마크다운 문법은 사용하지 말고 일반 문장으로 작성하세요.

[제목] ${trimmedTitle}
[내용] ${trimmedContent}`

  try {
    const ai = new GoogleGenAI({ apiKey })
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
    })

    const summary = response.text?.trim()

    if (!summary) {
      return { error: '요약 결과를 생성하지 못했습니다.' }
    }

    const supabase = createServerSupabaseClient()
    const { error } = await supabase
      .from('memos')
      .update({ summary })
      .eq('id', memoId)

    if (error) {
      return { error: `요약 저장 실패: ${error.message}` }
    }

    revalidatePath('/')
    return { summary }
  } catch (error) {
    console.error('Gemini summarize error:', error)
    return { error: '요약 생성 중 오류가 발생했습니다.' }
  }
}
