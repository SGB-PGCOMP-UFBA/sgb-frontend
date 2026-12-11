/**
 * Só o `npm run test:future` define SGB_TEST_YEARS_AHEAD. Ele adianta o relógio
 * para que um teste com data fixa que vai vencer quebre hoje, e não no dia em
 * que a data passar. Os timers continuam reais, então só `Date` muda, e ele
 * continua andando para não travar quem mede tempo.
 */
export function advanceClock(years: number) {
  const now = new Date()
  now.setFullYear(now.getFullYear() + years)

  jest.useFakeTimers({
    now,
    advanceTimers: true,
    doNotFake: [
      'hrtime',
      'nextTick',
      'performance',
      'queueMicrotask',
      'requestAnimationFrame',
      'cancelAnimationFrame',
      'requestIdleCallback',
      'cancelIdleCallback',
      'setImmediate',
      'clearImmediate',
      'setInterval',
      'clearInterval',
      'setTimeout',
      'clearTimeout',
    ],
  })
}

const yearsAhead = process.env.SGB_TEST_YEARS_AHEAD

// O beforeEach repõe o relógio depois de um teste que chamou useRealTimers().
if (yearsAhead) {
  advanceClock(Number(yearsAhead))
  beforeEach(() => advanceClock(Number(yearsAhead)))
}
