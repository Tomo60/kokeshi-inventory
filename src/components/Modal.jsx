import { useEffect, useRef } from 'react'

// iPhone の Safari はキーボードが出ても fixed 要素の基準（レイアウトビューポート）を縮めない。
// 画面下から出るシートだと、入力欄がキーボードの裏に隠れてしまう。
// そこで visualViewport（キーボードを除いた実際の見える範囲）に合わせて、
// 背景の高さとシートの最大の高さを調整し、フォーカスされた入力欄を見える位置へ動かす。
export default function Modal({ title, onClose, children }) {
  const overlayRef = useRef(null)
  const boxRef = useRef(null)

  useEffect(() => {
    const vv = window.visualViewport
    const overlay = overlayRef.current
    const box = boxRef.current
    if (!vv || !overlay || !box) return undefined

    // 画面の背景がスクロールして入力欄がずれるのを防ぐ
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const fit = () => {
      // 見える範囲の上端と高さに背景を合わせる（キーボードの分だけ縮む）
      overlay.style.top = `${vv.offsetTop}px`
      overlay.style.height = `${vv.height}px`
      overlay.style.bottom = 'auto'
      box.style.maxHeight = `${Math.round(vv.height * 0.92)}px`
    }
    const keepFocusedVisible = () => {
      const el = document.activeElement
      if (el && box.contains(el) && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) {
        el.scrollIntoView({ block: 'center', behavior: 'smooth' })
      }
    }
    const onResize = () => {
      fit()
      keepFocusedVisible()
    }
    // キーボードの表示アニメーションが終わってから動かす
    const onFocusIn = () => setTimeout(keepFocusedVisible, 300)

    fit()
    vv.addEventListener('resize', onResize)
    vv.addEventListener('scroll', fit)
    box.addEventListener('focusin', onFocusIn)
    return () => {
      vv.removeEventListener('resize', onResize)
      vv.removeEventListener('scroll', fit)
      box.removeEventListener('focusin', onFocusIn)
      document.body.style.overflow = prevOverflow
    }
  }, [])

  return (
    <div ref={overlayRef} className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={boxRef} className="modal-box">
        <button className="close-btn" onClick={onClose}>✕</button>
        <div className="modal-title">{title}</div>
        {children}
      </div>
    </div>
  )
}
