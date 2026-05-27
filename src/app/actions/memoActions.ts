'use server'

import { revalidatePath } from 'next/cache'
import { v4 as uuidv4 } from 'uuid'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { Memo, MemoFormData } from '@/types/memo'
import { MemoRow } from '@/types/supabase'
import {
  formDataToInsert,
  formDataToUpdate,
  rowToMemo,
} from '@/utils/memoMapper'
import { sampleMemosForSeed } from '@/utils/seedData'

const HOME_PATH = '/'

const revalidateMemos = () => {
  revalidatePath(HOME_PATH)
}

export async function getMemosAction(): Promise<Memo[]> {
  const supabase = createServerSupabaseClient()

  const { data, error } = await supabase
    .from('memos')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(`메모 목록 조회 실패: ${error.message}`)
  }

  return (data as MemoRow[]).map(rowToMemo)
}

export async function createMemoAction(formData: MemoFormData): Promise<Memo> {
  const supabase = createServerSupabaseClient()
  const now = new Date().toISOString()
  const id = uuidv4()
  const insertData = formDataToInsert(id, formData, {
    createdAt: now,
    updatedAt: now,
  })

  const { data, error } = await supabase
    .from('memos')
    .insert(insertData)
    .select('*')
    .single()

  if (error) {
    throw new Error(`메모 생성 실패: ${error.message}`)
  }

  revalidateMemos()
  return rowToMemo(data as MemoRow)
}

export async function updateMemoAction(
  id: string,
  formData: MemoFormData
): Promise<Memo> {
  const supabase = createServerSupabaseClient()
  const updateData = formDataToUpdate(formData, new Date().toISOString())

  const { data, error } = await supabase
    .from('memos')
    .update(updateData)
    .eq('id', id)
    .select('*')
    .single()

  if (error) {
    throw new Error(`메모 수정 실패: ${error.message}`)
  }

  revalidateMemos()
  return rowToMemo(data as MemoRow)
}

export async function deleteMemoAction(id: string): Promise<void> {
  const supabase = createServerSupabaseClient()

  const { error } = await supabase.from('memos').delete().eq('id', id)

  if (error) {
    throw new Error(`메모 삭제 실패: ${error.message}`)
  }

  revalidateMemos()
}

export async function clearAllMemosAction(): Promise<void> {
  const supabase = createServerSupabaseClient()

  const { error } = await supabase
    .from('memos')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000')

  if (error) {
    throw new Error(`메모 전체 삭제 실패: ${error.message}`)
  }

  revalidateMemos()
}

export async function seedSampleDataAction(): Promise<boolean> {
  const supabase = createServerSupabaseClient()

  const { count, error: countError } = await supabase
    .from('memos')
    .select('*', { count: 'exact', head: true })

  if (countError) {
    throw new Error(`메모 개수 확인 실패: ${countError.message}`)
  }

  if (count && count > 0) {
    return false
  }

  const rows = sampleMemosForSeed.map(memo => ({
    id: memo.id,
    title: memo.title,
    content: memo.content,
    category: memo.category,
    tags: memo.tags,
    created_at: memo.createdAt,
    updated_at: memo.updatedAt,
  }))

  const { error } = await supabase.from('memos').insert(rows)

  if (error) {
    throw new Error(`샘플 데이터 시딩 실패: ${error.message}`)
  }

  revalidateMemos()
  return true
}

export async function getMemoSummaryAction(id: string): Promise<string | null> {
  const supabase = createServerSupabaseClient()

  const { data, error } = await supabase
    .from('memos')
    .select('summary')
    .eq('id', id)
    .single()

  if (error) {
    throw new Error(`요약 조회 실패: ${error.message}`)
  }

  return (data as { summary: string | null }).summary
}
