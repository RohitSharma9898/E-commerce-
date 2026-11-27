const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const inrPreciseFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/**
 * Formats an integer amount in paise into INR (₹).
 * @param {number} paise
 * @param {{ showDecimals?: boolean }} [options]
 * @returns {string}
 */
export function formatINR(paise, { showDecimals = false } = {}) {
  const rupees = Number(paise || 0) / 100
  return showDecimals ? inrPreciseFormatter.format(rupees) : inrFormatter.format(rupees)
}
