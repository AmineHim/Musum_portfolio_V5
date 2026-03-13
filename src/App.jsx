// App.jsx — Orchestrateur principal
//
// ── Raccourcis ───────────────────────────────────────────────────
//   Échap    → libère la souris (natif PointerLock) — aucun menu
//   E/Espace → interagir avec tableau ou avatar
// ────────────────────────────────────────────────────────────────
import { useState, useCallback, useRef, useEffect } from 'react'
import { Scene }          from './components/Scene.jsx'
import { HUD }            from './components/HUD.jsx'
import { Modal }          from './components/Modal.jsx'
import { AvatarDialog }   from './components/AvatarDialog.jsx'
import { MobileJoystick } from './components/MobileJoystick.jsx'

function useIsTouchDevice() {
  const [isTouch, setIsTouch] = useState(false)
  useEffect(() => {
    setIsTouch('ontouchstart' in window || navigator.maxTouchPoints > 0)
  }, [])
  return isTouch
}

export default function App() {
  const [phase, setPhase]             = useState('entry')
  const [locked, setLocked]           = useState(false)
  const [nearArtwork, setNearArtwork] = useState(null)
  const [openArtwork, setOpenArtwork] = useState(null)
  const [nearAvatar,  setNearAvatar]  = useState(false)

  const cameraActionRef = useRef(null)
  const isTouch = useIsTouchDevice()

  const isExploring  = phase === 'exploring'
  const isModal      = phase === 'modal' && !!openArtwork
  const isAvatarOpen = phase === 'avatarDialog'
  const isAnyOverlay = isModal || isAvatarOpen
  const sceneVisible = phase !== 'entry'

  // ── Entrée ───────────────────────────────────────────────────
  const handleEnter = useCallback(() => setPhase('exploring'), [])

  // ── Lock ─────────────────────────────────────────────────────
  const handleLockChange = useCallback((v) => setLocked(v), [])

  // ── Proximité ────────────────────────────────────────────────
  const handleNearArtwork = useCallback((art) => setNearArtwork(art), [])
  const handleNearAvatar  = useCallback((v)   => setNearAvatar(v),   [])

  // ── Ouvrir tableau ────────────────────────────────────────────
  const handleOpenArtwork = useCallback((art) => {
    setOpenArtwork(art)
    setPhase('modal')
    document.exitPointerLock?.()
  }, [])
  const handleCloseModal = useCallback(() => {
    setOpenArtwork(null)
    setPhase('exploring')
  }, [])

  // ── Ouvrir avatar ─────────────────────────────────────────────
  const handleOpenAvatar  = useCallback(() => {
    setPhase('avatarDialog')
    document.exitPointerLock?.()
  }, [])
  const handleCloseAvatar = useCallback(() => setPhase('exploring'), [])

  // ── Clic droit = ferme la modale / dialogue ouverte ──────────
  useEffect(() => {
    if (!isAnyOverlay) return
    const handleContext = (e) => {
      e.preventDefault()
      if (isModal)      handleCloseModal()
      if (isAvatarOpen) handleCloseAvatar()
    }
    window.addEventListener('contextmenu', handleContext)
    return () => window.removeEventListener('contextmenu', handleContext)
  }, [isAnyOverlay, isModal, isAvatarOpen, handleCloseModal, handleCloseAvatar])

  return (
    <>
      {/* ══ ÉCRAN D'ACCUEIL ══════════════════════════════════ */}
      {phase === 'entry' && (
        <div className="entry-overlay">
          <div className="entry-overlay__eyebrow">Portfolio Interactif · Data Science & IA</div>
          <div className="entry-overlay__name">Amine</div>
          <h1 className="entry-overlay__title">Musée<br />Virtuel</h1>
          <p className="entry-overlay__subtitle">
            Data Scientist · IA Générative · Développement
          </p>
          <div className="entry-overlay__divider" />
          <button className="entry-btn" onClick={handleEnter}>
            Entrer dans le musée
          </button>
          <p className="entry-overlay__hint">
            Cliquez dans la scène pour capturer la souris · ZQSD pour se déplacer
          </p>
        </div>
      )}

      {/* ══ SCÈNE 3D ═════════════════════════════════════════ */}
      {sceneVisible && (
        <>
          <Scene
            locked={locked}
            onLockChange={handleLockChange}
            onNearArtwork={handleNearArtwork}
            nearArtwork={nearArtwork}
            onOpenArtwork={handleOpenArtwork}
            nearAvatar={nearAvatar}
            onNearAvatar={handleNearAvatar}
            onOpenAvatar={handleOpenAvatar}
            cameraActionRef={cameraActionRef}
          />

          {/* HUD — viseur + prompts de proximité */}
          <HUD nearArtwork={nearArtwork} nearAvatar={nearAvatar} locked={locked} />

          {/* Hint permanent discret en bas */}
          {isExploring && (
            <div className={`mouse-hint${locked ? ' mouse-hint--locked' : ' mouse-hint--free'}`}>
              {locked
                ? 'Échap · Libérer la souris'
                : 'Cliquez dans la scène pour reprendre le contrôle · Échap · Libérer'}
            </div>
          )}

          {/* Joystick mobile */}
          <MobileJoystick visible={isTouch} />
        </>
      )}

      {/* ══ MODAL TABLEAU ════════════════════════════════════ */}
      {isModal      && <Modal artwork={openArtwork} onClose={handleCloseModal} />}

      {/* ══ DIALOGUE AVATAR ══════════════════════════════════ */}
      {isAvatarOpen && <AvatarDialog onClose={handleCloseAvatar} />}
    </>
  )
}
