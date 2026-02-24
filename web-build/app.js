// mobile-app/app.js
// Minimal scanner + offline queue implementation.
// Configure APPS_SCRIPT_URL in config below (or replace at build-time).
const CONFIG = {
  APPS_SCRIPT_URL: "REPLACE_WITH_APPS_SCRIPT_URL", // example: https://script.google.com/macros/s/AKfy.../exec
}

const readerId = "reader"
const statusEl = document.getElementById("status")
const queueKey = "attendance_queued"
const okBtn = document.getElementById("okBtn")
const resultEl = document.getElementById("result")
const resultTitle = document.getElementById("resultTitle")
const resultMessage = document.getElementById("resultMessage")
const queueCount = document.getElementById("queueCount")
const syncBtn = document.getElementById("syncBtn")

let html5QrcodeScanner = null
let isProcessing = false

function dbg(...args){
  try{console.debug(...args)}catch(e){}
}

function updateQueueUI(){
  const q = JSON.parse(localStorage.getItem(queueKey) || "[]")
  queueCount.textContent = `Queued: ${q.length}`
}

function enqueue(payload){
  const q = JSON.parse(localStorage.getItem(queueKey) || "[]")
  q.push(payload)
  localStorage.setItem(queueKey, JSON.stringify(q))
  updateQueueUI()
}

async function flushQueue(){
  const q = JSON.parse(localStorage.getItem(queueKey) || "[]")
  if (!q.length) return
  dbg("flushing queue", q)
  const successes = []
  for (let i = 0; i < q.length; i++){
    const item = q[i]
    try{
      const res = await postToEndpoint(item)
      if (res && res.status) successes.push(i)
    }catch(e){
      dbg('flush failed', e)
      break
    }
  }
  if (successes.length){
    // remove first successes.length items
    const remaining = q.slice(successes.length)
    localStorage.setItem(queueKey, JSON.stringify(remaining))
    updateQueueUI()
  }
}

async function postToEndpoint(payload){
  // send to Apps Script endpoint (POST JSON)
  const url = CONFIG.APPS_SCRIPT_URL
  if (!url) throw new Error('APPS_SCRIPT_URL not configured')
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!response.ok) throw new Error('Network error')
  return response.json().catch(()=>({status:'ok'}))
}

function showResult(statusObj){
  resultEl.classList.remove('hidden')
  const isSuccess = statusObj.status === 'success'
  const isDup = statusObj.status === 'duplicate'
  resultTitle.textContent = isSuccess ? 'Attendance marked' : isDup ? 'Already marked' : 'Scan Error'
  resultMessage.textContent = statusObj.participant ? `${statusObj.participant.name} • ${statusObj.participant.id}` : statusObj.message || ''
}

function hideResult(){
  resultEl.classList.add('hidden')
}

async function handleDecoded(decodedText){
  if (isProcessing) return
  isProcessing = true
  statusEl.textContent = 'Processing...'
  dbg('decoded', decodedText)
  let participant = null
  try{
    participant = JSON.parse(decodedText)
  }catch(e){
    showResult({ status: 'error', message: 'Invalid QR: expected JSON' })
    isProcessing = false
    statusEl.textContent = navigator.onLine ? 'Online' : 'Offline'
    return
  }

  // prepare payload for Apps Script
  const payload = {
    sheetName: 'Sheet1',
    participantData: { ...participant, timestamp: new Date().toISOString() }
  }

  // Stop scanner so user sees result and we don't double-scan
  try{ await html5QrcodeScanner.stop(); }catch(e){ dbg('stop error', e) }

  // Try to send now if online
  if (navigator.onLine){
    try{
      const resp = await postToEndpoint(payload)
      showResult({ ...resp, participant })
    }catch(e){
      // if network error, enqueue and show queued message
      enqueue(payload)
      showResult({ status: 'error', message: 'Saved offline — will sync later', participant })
    }
  } else {
    enqueue(payload)
    showResult({ status: 'error', message: 'Saved offline — will sync later', participant })
  }

  isProcessing = false
  statusEl.textContent = navigator.onLine ? 'Online' : 'Offline'
}

function startScanner(){
  const config = { fps: 30, qrbox: { width: 220, height: 220 } }
  html5QrcodeScanner = new Html5Qrcode(readerId)
  html5QrcodeScanner.start({ facingMode: 'environment' }, config, (decoded)=> handleDecoded(decoded), ()=>{})
  statusEl.textContent = navigator.onLine ? 'Online' : 'Offline'
}

function stopScanner(){
  if (!html5QrcodeScanner) return Promise.resolve()
  return html5QrcodeScanner.stop().then(()=>{}).catch(()=>{})
}

okBtn.addEventListener('click', async ()=>{
  hideResult()
  // restart scanner
  try{ await startScanner(); }catch(e){ dbg('restart', e) }
})

syncBtn.addEventListener('click', async ()=>{
  if (!navigator.onLine) return alert('No network')
  await flushQueue()
})

window.addEventListener('online', ()=>{
  statusEl.textContent = 'Online'
  flushQueue()
})
window.addEventListener('offline', ()=> statusEl.textContent = 'Offline')

// register service worker for caching
if ('serviceWorker' in navigator){
  window.addEventListener('load', ()=>{
    navigator.serviceWorker.register('/sw.js').catch(e=>dbg('sw register failed', e))
  })
}

// init
updateQueueUI()
startScanner()

// expose for debugging
window._attendance = { enqueue, flushQueue, startScanner, stopScanner }
