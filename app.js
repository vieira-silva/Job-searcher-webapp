// app.js - Brazil Job Searcher Webapp (mobile-friendly)
function $(id){return document.getElementById(id)}
const logEl = $('log')

function setLog(msg){ logEl.textContent = msg }

function extractKeywordsFromText(text){
  if(!text) return 'engineer'
  const stop = new Set(['and','or','the','a','an','de','do','da','dos','das','em','com','para','por','se','que','e','com','profissional','experiência','anos','year','years','engenheiro','engenheira'])
  const words = text.normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[^\p{L}\d\s]/gu,' ').toLowerCase().split(/\s+/).filter(w=>w.length>2 && !stop.has(w))
  const freq = {}
  words.forEach(w=> freq[w]=(freq[w]||0)+1)
  const keys = Object.keys(freq).sort((a,b)=>freq[b]-freq[a]).slice(0,6)
  return keys.join(' ') || 'engineer'
}

// URL builders
function buildIndeedUrl(keywords, state){ const q=encodeURIComponent(keywords); const l=encodeURIComponent(state + ', Brasil'); return `https://br.indeed.com/jobs?q=${q}&l=${l}&sort=date` }
function buildVagasUrl(keywords, state){ const q=encodeURIComponent(keywords); const loc=encodeURIComponent(state); return `https://www.vagas.com.br/vagas?q=${q}&onde=${loc}` }
function buildInfoJobsUrl(keywords, state){ const q=encodeURIComponent(keywords); const loc=encodeURIComponent(state); return `https://www.infojobs.com.br/vagas-de-${q}/?where=${loc}` }
function buildGoogleSiteSearch(keywords, state){ const k=encodeURIComponent(keywords + " site:br.indeed.com OR site:vagas.com.br OR site:infojobs.com.br OR site:catho.com.br"); const loc=encodeURIComponent(state); return `https://www.google.com/search?q=${k}+${loc}&tbs=qdr:w` }
function buildCathoUrl(keywords, state){ const q=encodeURIComponent(keywords); const loc=encodeURIComponent(state); return `https://www.catho.com.br/vagas/?q=${q}&estado=${loc}` }
function buildGlassdoorUrl(keywords, state){ const q=encodeURIComponent(keywords); const loc=encodeURIComponent(state); return `https://www.glassdoor.com.br/Vaga/${q}-vaga-${loc}.htm` }
function buildLinkedInJobsUrl(keywords, state){ const q=encodeURIComponent(keywords); const loc=encodeURIComponent(state + ', Brasil'); return `https://www.linkedin.com/jobs/search/?keywords=${q}&location=${loc}&f_TPR=r86400` }
function buildTrabalhaBrasilUrl(keywords, state){ const q=encodeURIComponent(keywords); const loc=encodeURIComponent(state); return `https://www.trabalhabrasil.com.br/vagas-empregos/${loc}/${q}` }
function buildTramposUrl(keywords, state){ const q=encodeURIComponent(keywords); return `https://trampos.co/?s=${q}` }
function buildJoobleUrl(keywords, state){ const q=encodeURIComponent(keywords); const loc=encodeURIComponent(state); return `https://br.jooble.org/search?q=${q}&l=${loc}` }
function buildJoobleAlt(keywords, state){ return buildJoobleUrl(keywords,state) }
function buildDefaultSite(key, keywords,state){
  if(key==='indeed') return buildIndeedUrl(keywords,state)
  if(key==='vagas') return buildVagasUrl(keywords,state)
  if(key==='infojobs') return buildInfoJobsUrl(keywords,state)
  if(key==='google') return buildGoogleSiteSearch(keywords,state)
  if(key==='catho') return buildCathoUrl(keywords,state)
  if(key==='glassdoor') return buildGlassdoorUrl(keywords,state)
  if(key==='linkedinjobs') return buildLinkedInJobsUrl(keywords,state)
  if(key==='trabalhabrasil') return buildTrabalhaBrasilUrl(keywords,state)
  if(key==='trampos') return buildTramposUrl(keywords,state)
  if(key==='jooble') return buildJoobleUrl(keywords,state)
  return null
}

// Attempt to fetch LinkedIn public page (will often be blocked); fallback to pasted text
async function fetchLinkedInProfile(url){
  try{
    const resp = await fetch(url, {mode:'cors'})
    if(!resp.ok) throw new Error('Fetch failed: ' + resp.status)
    const html = await resp.text()
    const title = (html.match(/<title>([\s\S]*?)<\/title>/i) || [null,''])[1] || ''
    const desc = (html.match(/<meta name="description" content="([\s\S]*?)"/i) || [null,''])[1] || ''
    const combined = [title,desc].join(' ')
    return combined.replace(/<[^>]+>/g,' ').trim()
  }catch(e){
    console.warn('LinkedIn fetch failed',e)
    throw e
  }
}

function gatherSelectedStates(){
  return Array.from(document.querySelectorAll('#states input[type=checkbox]:checked')).map(i=>i.value)
}
function gatherSelectedSites(){
  return Array.from(document.querySelectorAll('#sites input[type=checkbox]:checked')).map(i=>i.value)
}

document.getElementById('searchBtn').addEventListener('click', async ()=>{
  setLog('Preparando busca...')
  const linkedinUrl = $('linkedinUrl').value.trim()
  const profileText = $('profileText').value.trim()
  let textForKeywords = profileText
  if(!textForKeywords && linkedinUrl){
    setLog('Tentando buscar LinkedIn (pode falhar se exigir login)...')
    try{
      const fetched = await fetchLinkedInProfile(linkedinUrl)
      textForKeywords = fetched
      setLog('LinkedIn lido com sucesso.')
    }catch(e){
      setLog('Não foi possível ler LinkedIn publicamente. Usando texto fornecido ou palavra-chave padrão.')
    }
  }
  if(!textForKeywords) textForKeywords = 'engineer'
  const keywords = extractKeywordsFromText(textForKeywords)
  setLog('Palavras-chave: ' + keywords)
  const states = gatherSelectedStates()
  const sites = gatherSelectedSites()
  if(states.length===0){ setLog('Selecione ao menos um estado.'); return }
  if(sites.length===0){ setLog('Selecione ao menos um site.'); return }
  // Build URLs
  const urls=[]
  for(const state of states){
    for(const site of sites){
      const u = buildDefaultSite(site, keywords, state)
      if(u) urls.push({site, state, url:u})
    }
  }
  // Open tabs/windows — on mobile many popups may be blocked; we open sequentially on user gesture to maximize success
  setLog(`Abrindo ${urls.length} resultados (uma aba por site/estado).`)
  for(const item of urls){
    window.open(item.url, '_blank')
    await new Promise(r=>setTimeout(r,220)) // short pause to reduce popup blocking
  }
  setLog('Pronto — revisite as abas abertas para aplicar.')
})

document.getElementById('previewBtn').addEventListener('click', ()=>{
  const linkedinUrl = $('linkedinUrl').value.trim()
  const profileText = $('profileText').value.trim()
  const textForKeywords = profileText || ''
  const keywords = extractKeywordsFromText(textForKeywords)
  const states = gatherSelectedStates()
  const sites = gatherSelectedSites()
  const urls=[]
  for(const state of states){
    for(const site of sites){
      const u = buildDefaultSite(site, keywords, state)
      if(u) urls.push(u)
    }
  }
  const win = window.open('', '_blank')
  win.document.write('<pre>' + urls.join('\n') + '</pre>')
})
