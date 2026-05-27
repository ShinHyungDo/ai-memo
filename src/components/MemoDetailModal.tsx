'use client'

import { useCallback, useEffect, useState } from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { getMemoSummaryAction } from '@/app/actions/memoActions'
import { summarizeMemoAction } from '@/app/actions/summarizeActions'
import { Memo, MEMO_CATEGORIES } from '@/types/memo'

interface MemoDetailModalProps {
  memo: Memo | null
  onClose: () => void
  onEdit: (memo: Memo) => void
  onDelete: (id: string) => void
}

export default function MemoDetailModal({
  memo,
  onClose,
  onEdit,
  onDelete,
}: MemoDetailModalProps) {
  const [summary, setSummary] = useState<string | null>(null)
  const [isSummarizing, setIsSummarizing] = useState(false)
  const [summaryError, setSummaryError] = useState<string | null>(null)

  useEffect(() => {
    if (!memo) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [memo, onClose])

  useEffect(() => {
    if (!memo) {
      setSummary(null)
      setSummaryError(null)
      setIsSummarizing(false)
      return
    }

    setSummary(null)
    setSummaryError(null)
    setIsSummarizing(false)

    void getMemoSummaryAction(memo.id)
      .then(existingSummary => {
        if (existingSummary) {
          setSummary(existingSummary)
        }
      })
      .catch(error => {
        console.error('Failed to load memo summary:', error)
      })
  }, [memo])

  const handleSummarize = useCallback(async () => {
    if (!memo || isSummarizing) return

    setIsSummarizing(true)
    setSummaryError(null)

    try {
      const data = await summarizeMemoAction(
        memo.id,
        memo.title,
        memo.content
      )

      if ('error' in data) {
        throw new Error(data.error)
      }

      setSummary(data.summary)
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : '요약 생성 중 오류가 발생했습니다.'
      setSummaryError(message)
    } finally {
      setIsSummarizing(false)
    }
  }, [memo, isSummarizing])

  if (!memo) return null

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      personal: 'bg-blue-100 text-blue-800 border-blue-200',
      work: 'bg-green-100 text-green-800 border-green-200',
      study: 'bg-purple-100 text-purple-800 border-purple-200',
      idea: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      other: 'bg-gray-100 text-gray-800 border-gray-200',
    }
    return colors[category] ?? colors.other
  }

  const handleDelete = () => {
    if (window.confirm('정말로 이 메모를 삭제하시겠습니까?')) {
      onDelete(memo.id)
      onClose()
    }
  }

  const handleEdit = () => {
    onEdit(memo)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* 헤더 */}
        <div className="flex items-start justify-between p-6 border-b border-gray-100">
          <div className="flex-1 pr-4">
            <h2 className="text-xl font-bold text-gray-900 leading-tight mb-3">
              {memo.title}
            </h2>
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold border ${getCategoryColor(memo.category)}`}
              >
                {MEMO_CATEGORIES[memo.category as keyof typeof MEMO_CATEGORIES] ??
                  memo.category}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
            aria-label="닫기"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* 날짜 정보 */}
        <div className="px-6 py-3 bg-gray-50 border-b border-gray-100 flex flex-wrap gap-4 text-xs text-gray-500">
          <div className="flex items-center gap-1">
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>작성: {formatDate(memo.createdAt)}</span>
          </div>
          {memo.createdAt !== memo.updatedAt && (
            <div className="flex items-center gap-1">
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
              <span>수정: {formatDate(memo.updatedAt)}</span>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* AI 요약 */}
          <section
            className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4"
            data-testid="memo-summary-section"
          >
            <div className="flex items-center justify-between gap-3 mb-3">
              <h3 className="text-sm font-semibold text-indigo-900 flex items-center gap-1.5">
                <span aria-hidden="true">✨</span>
                AI 요약
              </h3>
              {!isSummarizing && (
                <button
                  onClick={handleSummarize}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-700 bg-white hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors"
                  data-testid="summarize-button"
                >
                  {summary ? '다시 요약' : 'AI로 요약하기'}
                </button>
              )}
            </div>

            {isSummarizing && (
              <div
                className="flex items-center gap-2 text-sm text-indigo-700"
                data-testid="summarize-loading"
              >
                <svg
                  className="w-4 h-4 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                요약 생성 중...
              </div>
            )}

            {!isSummarizing && summaryError && (
              <div
                className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700"
                data-testid="summarize-error"
              >
                {summaryError}
              </div>
            )}

            {!isSummarizing && summary && !summaryError && (
              <p
                className="text-sm leading-relaxed text-indigo-950 whitespace-pre-wrap"
                data-testid="summarize-result"
              >
                {summary}
              </p>
            )}

            {!isSummarizing && !summary && !summaryError && (
              <p className="text-sm text-indigo-700/80">
                버튼을 눌러 메모 내용을 AI로 요약해 보세요.
              </p>
            )}
          </section>

          {/* 본문 */}
          <div className="prose prose-sm max-w-none text-gray-800 prose-headings:text-gray-900 prose-headings:font-bold prose-strong:text-gray-900 prose-a:text-blue-600 prose-blockquote:border-blue-300 prose-pre:bg-gray-900 prose-pre:text-gray-100 prose-code:text-pink-600 prose-code:bg-pink-50 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:before:content-none prose-code:after:content-none">
            <Markdown remarkPlugins={[remarkGfm]}>{memo.content}</Markdown>
          </div>
        </div>

        {/* 태그 */}
        {memo.tags.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-100">
            <div className="flex flex-wrap gap-2">
              {memo.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-2.5 py-1 bg-gray-100 text-gray-600 text-xs rounded-md font-medium"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* 액션 버튼 */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100">
          <button
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
            삭제
          </button>
          <button
            onClick={handleEdit}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
            편집
          </button>
        </div>
      </div>
    </div>
  )
}
