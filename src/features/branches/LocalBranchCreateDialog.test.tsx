// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { BranchDto } from '../../lib/types'
import LocalBranchCreateDialog from './LocalBranchCreateDialog'

const branch: BranchDto = {
  name: 'feature/login',
  isRemote: false,
  isHead: false,
  upstream: null,
  ahead: 0,
  behind: 0,
  oid: '0123456789012345678901234567890123456789',
  shortOid: '0123456',
  subject: 'feature'
}

afterEach(cleanup)

describe('LocalBranchCreateDialog', () => {
  it('defaults to branch-name-copy and checks out by default', () => {
    const onSubmit = vi.fn()
    render(
      <LocalBranchCreateDialog
        branch={branch}
        existingLocalNames={[]}
        busy={false}
        onCancel={vi.fn()}
        onSubmit={onSubmit}
      />
    )

    const input = screen.getByLabelText('新分支名称') as HTMLInputElement
    expect(input.value).toBe('feature/login-copy')
    expect((screen.getByLabelText('创建成功后切换到该分支') as HTMLInputElement).checked).toBe(true)

    fireEvent.change(input, { target: { value: 'feature/renamed' } })
    fireEvent.click(screen.getByRole('button', { name: '创建分支' }))
    expect(onSubmit).toHaveBeenCalledWith('feature/renamed', true)
  })

  it('switches instead of creating when the local branch already exists', () => {
    const onSubmit = vi.fn()
    render(
      <LocalBranchCreateDialog
        branch={branch}
        existingLocalNames={['feature/login-copy']}
        busy={false}
        onCancel={vi.fn()}
        onSubmit={onSubmit}
      />
    )

    fireEvent.click(screen.getByRole('button', { name: '切换到现有分支' }))
    expect(onSubmit).toHaveBeenCalledWith('feature/login-copy', true)
  })

  it('blocks an existing branch when checkout is disabled', () => {
    const onSubmit = vi.fn()
    render(
      <LocalBranchCreateDialog
        branch={branch}
        existingLocalNames={['feature/login-copy']}
        busy={false}
        onCancel={vi.fn()}
        onSubmit={onSubmit}
      />
    )

    fireEvent.click(screen.getByLabelText('创建成功后切换到该分支'))
    expect(screen.getByText('同名本地分支已存在；勾选切换后才能继续。')).toBeTruthy()
    expect((screen.getByRole('button', { name: '创建分支' }) as HTMLButtonElement).disabled).toBe(
      true
    )
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('shows the source branch info', () => {
    render(
      <LocalBranchCreateDialog
        branch={branch}
        existingLocalNames={[]}
        busy={false}
        onCancel={vi.fn()}
        onSubmit={vi.fn()}
      />
    )

    expect(screen.getByText(/feature\/login/)).toBeTruthy()
    expect(screen.getByText(/0123456/)).toBeTruthy()
  })

  it('disables submit when name is empty', () => {
    render(
      <LocalBranchCreateDialog
        branch={branch}
        existingLocalNames={[]}
        busy={false}
        onCancel={vi.fn()}
        onSubmit={vi.fn()}
      />
    )

    const input = screen.getByLabelText('新分支名称') as HTMLInputElement
    fireEvent.change(input, { target: { value: '' } })
    expect((screen.getByRole('button', { name: '创建分支' }) as HTMLButtonElement).disabled).toBe(
      true
    )
  })
})
