import { describe, expect, it, vi } from 'vitest'

import { canDeleteCategory } from '../../src/utils/categoryRules'

describe('canDeleteCategory', () => {
  it.each([
    {
      tasksCount: 0,
      expected: true,
      caso: 'valor-limite: nenhuma tarefa associada permite a exclusão'
    },
    {
      tasksCount: 1,
      expected: false,
      caso: 'valor-limite: uma tarefa associada impede a exclusão'
    },
    {
      tasksCount: 10,
      expected: false,
      caso: 'partição: dez tarefas associadas impedem a exclusão'
    }
  ])('RN02 — $caso', ({ tasksCount, expected }) => {
    const result = canDeleteCategory(tasksCount)
    expect(result).toBe(expected)
  })
})
