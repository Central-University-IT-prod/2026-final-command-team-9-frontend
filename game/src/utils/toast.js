let currentToast = null
const queue = []
const DISPLAY_MS = 5500

function showNext() {
  if (currentToast || queue.length === 0) return
  const message = queue.shift()
  const id = 'global-toast-' + Date.now()
  const div = document.createElement('div')
  div.id = id
  div.className =
    'tt-toast fixed bottom-24 left-1/2 z-[9999] rounded-xl border border-yellow-300/70 bg-black/90 px-4 py-3 text-sm text-yellow-100 shadow-lg'
  div.textContent = `🎉 ${message}`
  document.body.appendChild(div)
  requestAnimationFrame(() => div.classList.add('tt-toast-visible'))
  const timer = setTimeout(() => {
    div.classList.remove('tt-toast-visible')
    div.classList.add('tt-toast-leave')
    setTimeout(() => {
      if (div.parentNode) div.remove()
      currentToast = null
      showNext()
    }, 280)
  }, DISPLAY_MS)
  currentToast = { id, timer, el: div }
}

export function showToast(message) {
  try {
    queue.push(message)
    showNext()
  } catch {
    // ignore DOM errors
  }
}

