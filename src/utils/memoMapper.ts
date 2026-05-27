import { Memo, MemoFormData } from '@/types/memo'
import { MemoInsert, MemoRow, MemoUpdate } from '@/types/supabase'

export const rowToMemo = (row: MemoRow): Memo => ({
  id: row.id,
  title: row.title,
  content: row.content,
  category: row.category,
  tags: row.tags ?? [],
  createdAt: row.created_at,
  updatedAt: row.updated_at,
})

export const formDataToInsert = (
  id: string,
  formData: MemoFormData,
  timestamps: { createdAt: string; updatedAt: string }
): MemoInsert => ({
  id,
  title: formData.title,
  content: formData.content,
  category: formData.category,
  tags: formData.tags,
  created_at: timestamps.createdAt,
  updated_at: timestamps.updatedAt,
})

export const formDataToUpdate = (
  formData: MemoFormData,
  updatedAt: string
): MemoUpdate => ({
  title: formData.title,
  content: formData.content,
  category: formData.category,
  tags: formData.tags,
  updated_at: updatedAt,
})
