import { advanceClock } from './future-date.setup'

describe('advanceClock', () => {
  afterEach(() => {
    jest.useRealTimers()
  })

  it('com 3 anos, a data de hoje anda 3 anos e os timers continuam reais', () => {
    jest.useRealTimers()
    const realYear = new Date().getFullYear()

    advanceClock(3)
    setTimeout(() => undefined, 0)

    expect(new Date().getFullYear()).toBe(realYear + 3)
    expect(jest.getTimerCount()).toBe(0)
  })
})
