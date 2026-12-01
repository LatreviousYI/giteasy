import { useEffect, useId, useState } from 'react'
import Modal from '../../components/Modal'
import type { BranchDto } from '../../lib/types'

interface LocalBranchCreateDialogProps {
  branch: BranchDto
  existingLocalNames: string[]
  busy: boolean
  onCancel: () => void
  onSubmit: (name: string, checkout: boolean) => void
}

export default function LocalBranchCreateDialog({
  branch,
  existingLocalNames,
  busy,
  onCancel,
  onSubmit
}: LocalBranchCreateDialogProps) {
  const inputId = useId()
  const defaultName = `${branch.name}-copy`
  const [name, setName] = useState(defaultName)
  const [checkout, setCheckout] = useState(true)

  useEffect(() => {
    setName(defaultName)
    setCheckout(true)
  }, [branch.name, defaultName])

  const trimmed = name.trim()
  const existsLocally = existingLocalNames.includes(trimmed)
  const blocked = !trimmed || (existsLocally && !checkout)

  return (
    <Modal
      title="从本地分支创建新分支"
      onClose={onCancel}
      footer={
        <>
          <span className="spacer" />
          <button className="btn" onClick={onCancel} disabled={busy}>
            取消
          </button>
          <button
            className="btn btn-primary"
            onClick={() => trimmed && !blocked && onSubmit(trimmed, checkout)}
            disabled={busy || blocked}
          >
            {busy ? '处理中…' : existsLocally && checkout ? '切换到现有分支' : '创建分支'}
          </button>
        </>
      }
    >
      <div className="field">
        <label className="label" htmlFor={inputId}>
          新分支名称
        </label>
        <input
          id={inputId}
          className="input mono"
          autoFocus
          value={name}
          onChange={(event) => setName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && trimmed && !blocked) onSubmit(trimmed, checkout)
          }}
        />
      </div>

      <div className="text-[11px] text-[var(--text-subtle)]">
        基于 <span className="mono">{branch.name}</span>（{branch.shortOid}）创建。
      </div>

      <label className="check-row">
        <input
          type="checkbox"
          checked={checkout}
          onChange={(event) => setCheckout(event.target.checked)}
          disabled={busy}
        />
        创建成功后切换到该分支
      </label>

      {existsLocally && (
        <div className="text-[11.5px] text-[var(--warn-fg)]">
          {checkout
            ? '同名本地分支已存在，将切换到现有分支。'
            : '同名本地分支已存在；勾选切换后才能继续。'}
        </div>
      )}
    </Modal>
  )
}
