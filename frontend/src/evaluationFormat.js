export const percent = (value) => (value == null ? '—' : (value * 100).toFixed(1) + '%')
export const number = (value) => (value == null ? '—' : Number(value).toLocaleString('zh-CN'))
export const ms = (value) => (value == null ? '—' : Number(value).toFixed(1) + ' ms')
