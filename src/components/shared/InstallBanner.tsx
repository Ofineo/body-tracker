'use client'
import { useEffect, useState } from 'react'
const IOS_KEY = 'ios-install-dismissed'
function isIOS() { return typeof navigator!=='undefined'&&/iphone|ipad|ipod/i.test(navigator.userAgent)&&!(window as any).MSStream }
function isStandalone() { return typeof window!=='undefined'&&window.matchMedia('(display-mode: standalone)').matches }
export default function InstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [showAndroid, setShowAndroid] = useState(false)
  const [showIOS, setShowIOS] = useState(false)
  const [showUpdate, setShowUpdate] = useState(false)
  const [storageNote, setStorageNote] = useState<string|null>(null)
  useEffect(() => {
    const handler = (e: Event) => { e.preventDefault(); setDeferredPrompt(e); setShowAndroid(true) }
    window.addEventListener('beforeinstallprompt', handler)
    if (isIOS() && !isStandalone() && !localStorage.getItem(IOS_KEY)) setShowIOS(true)
    if (navigator.storage?.persist) navigator.storage.persist().then(g => { if (!g) setStorageNote('Persistent storage not granted. Data may be cleared by the browser if storage is low.') })
    if ('serviceWorker' in navigator) navigator.serviceWorker.ready.then(reg => {
      reg.addEventListener('updatefound', () => {
        const sw = reg.installing; if (!sw) return
        sw.addEventListener('statechange', () => { if (sw.state==='installed'&&navigator.serviceWorker.controller) setShowUpdate(true) })
      })
    })
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])
  return (
    <>
      {showUpdate && <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-green-700 text-white rounded-xl shadow-xl px-4 py-3 flex gap-3 items-center max-w-sm w-[calc(100%-2rem)]"><span className="text-sm flex-1">New version available.</span><button className="text-sm font-semibold underline" onClick={()=>{navigator.serviceWorker.ready.then(r=>{r.waiting?.postMessage('skipWaiting');window.location.reload()});setShowUpdate(false)}}>Reload</button><button className="text-sm opacity-70" onClick={()=>setShowUpdate(false)}>✕</button></div>}
      {showAndroid && <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 mx-4 mt-2 flex gap-3 items-center"><span className="text-sm text-green-800 flex-1">Install this app on your home screen for quick access.</span><button className="btn-primary text-sm" onClick={()=>{deferredPrompt?.prompt();setShowAndroid(false)}}>Install</button><button className="text-gray-400 text-sm" onClick={()=>setShowAndroid(false)}>✕</button></div>}
      {showIOS && <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 mx-4 mt-2"><div className="flex justify-between items-start"><p className="text-sm text-blue-800 font-semibold mb-1">Add to Home Screen</p><button className="text-gray-400 text-sm" onClick={()=>{localStorage.setItem(IOS_KEY,'1');setShowIOS(false)}}>✕</button></div><p className="text-sm text-blue-700">Tap the <strong>Share</strong> button (↑) in Safari, then tap <strong>Add to Home Screen</strong>.</p></div>}
      {storageNote && <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2 mx-4 mt-2 flex gap-2 items-center"><span className="text-xs text-amber-800 flex-1">{storageNote}</span><button className="text-gray-400 text-xs" onClick={()=>setStorageNote(null)}>✕</button></div>}
    </>
  )
}
