import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'

const projects = [
  { id:'alto-de-la-palma', name:'Alto de la Palma', type:'Finca', style:'Lodge', design:'assets/alto-de-la-palma.png', context:'assets/Alto%20plama%20render.png', desc:'Identidad rural con presencia desde la vía.' },
  { id:'bochica', name:'Bochica', type:'Proyecto turístico', style:'Lodge', design:'assets/bochica.png', context:'assets/Render%20Bochica.png', desc:'Una pieza pensada para ser reconocible a distancia.' },
  { id:'el-paso', name:'El Paso', type:'Finca', style:'Lodge', design:'assets/el-paso.png', context:'assets/El%20Paso.png', desc:'Una identidad fuerte para una entrada de campo.' },
  { id:'el-vergel', name:'El Vergel', type:'Finca', style:'Campestre', design:'assets/el-vergel.png', context:'assets/rENDER%20EL%20VERGEL.png', desc:'Composición orgánica y personalizada.' },
  { id:'hato-grande', name:'Hato Grande', type:'Finca', style:'Clásico', design:'assets/hato-grande.png', context:'assets/render-hato-grande.png', desc:'Lenguaje señorial y composición de alto impacto.' },
  { id:'ion', name:'ION Experience', type:'Hotel / experiencia', style:'Contemporáneo', design:'assets/ion.png', context:'assets/render-ion.png', desc:'Personalización con un lenguaje más contemporáneo.' },
  { id:'la-cabana', name:'La Cabaña', type:'Casa campestre', style:'Campestre', design:'assets/la-cabana.png', context:'assets/render-la-cabana.png', desc:'Una pieza cálida pensada para integrarse al paisaje.' },
  { id:'la-capilla', name:'Entre Mangos', type:'Finca', style:'Clásico', design:'assets/la-capilla.png', context:'assets/render-Entre-mangos.png', desc:'Una identidad de entrada construida alrededor del nombre.' },
  { id:'la-colina', name:'La Colina de Luz', type:'Casa campestre', style:'Campestre', design:'assets/la-colina.png', context:'assets/Fachada%20La%20colina%20de%20luz.png', desc:'Una pieza creada para formar parte de la entrada.' },
  { id:'la-gerona', name:'La Gerona', type:'Finca', style:'Clásico', design:'assets/la-gerona.png', context:'assets/Render%20la%20gerona.png', desc:'Escudo personalizado con una lectura tradicional.' },
  { id:'las-villas', name:'Las Villas', type:'Proyecto turístico', style:'Lodge', design:'assets/las-villas.png', context:'assets/render-las-villas.png', desc:'Una señal que funciona como parte del lugar.' },
  { id:'ursula', name:'Santa Úrsula', type:'Finca', style:'Clásico', design:'assets/ursula.png', context:'assets/Santa%20Ursula.png', desc:'Composición de carácter clásico y artesanal.' },
  { id:'valparaiso', name:'Valparaíso', type:'Finca', style:'Campestre', design:'assets/valparaiso.png', context:'assets/render-valparaiso.png', desc:'Diseño ornamental llevado a una escala arquitectónica.' },
  { id:'villa-bethel', name:'Villa Bethel', type:'Casa campestre', style:'Campestre', design:'assets/villa-bethel.png', context:'assets/render-villa-bethel.png', desc:'Volumen, ornamentación y presencia para una entrada privada.' },
  { id:'santa-ana', name:'Santa Ana', type:'Casa campestre', style:'Clásico', design:'assets/SANTA%20ANA.png', context:'assets/RENDER.png', desc:'Una identidad clásica para una entrada campestre.' },
  { id:'santarem', name:'Santarem', type:'Hotel / experiencia', style:'Contemporáneo', design:'assets/Santarem.png', context:'assets/Render%20La%20Santarem.png', desc:'Una experiencia de pareja con identidad propia.' },
]

const WHATSAPP_NUMBER = '573002658782'

// When the visitor is looking at a specific piece, name it in the message so
// the lead arrives with context instead of a blank "hola".
function whatsappUrl(projectName){
  const message = projectName
    ? `Hola, vi el aviso de ${projectName} en la colección de Arte y Madera y me gustaría recibir más información sobre un aviso personalizado para mi lugar.`
    : 'Hola, vi la colección de Arte y Madera y me gustaría recibir más información sobre un aviso personalizado para mi lugar.'
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

function App(){
  const [revealed,setRevealed]=useState(false)
  const [personalRevealed,setPersonalRevealed]=useState(false)
  const [activeIndex,setActiveIndex]=useState(0)
  const [hoverId,setHoverId]=useState(null)
  const [previewShown,setPreviewShown]=useState(null)
  const [focusedId,setFocusedId]=useState(null)
  const [trackHeight,setTrackHeight]=useState(null)
  const [hasInteracted,setHasInteracted]=useState(false)
  const [menuDocked,setMenuDocked]=useState(false)
  const [zoomed,setZoomed]=useState(false)
  const [zoomOrigin,setZoomOrigin]=useState('50% 50%')
  const [pan,setPan]=useState({x:0,y:0})
  const [zoomHintDismissed,setZoomHintDismissed]=useState(false)
  const [panning,setPanning]=useState(false)
  const touchRef = useRef({startX:0,startY:0,startTime:0,moved:false,panBase:{x:0,y:0}})
  const lastTapRef = useRef({time:0,x:0,y:0})
  const sectionHeadRef = useRef(null)
  const personalHeadRef = useRef(null)
  const trackRef = useRef(null)
  const menuLayerRef = useRef(null)
  const bgLayerRef = useRef(null)
  const reducedMotion = useRef(false)
  const focused = projects.find(p=>p.id===focusedId)
  const previewProject = projects.find(p=>p.id===previewShown)

  useEffect(()=>{
    // The scroll distance needed to reveal the whole menu must match how
    // tall the menu actually is, not a guessed vh figure — a mismatch there
    // is what made scrolling feel "stuck" (huge scroll distance, tiny reveal).
    const measure=()=>{
      const menu=menuLayerRef.current
      if(!menu || window.innerWidth<=900) return
      const stageH=window.innerHeight-78
      const menuRange=Math.max(0,menu.scrollHeight-stageH)
      setTrackHeight(menuRange+window.innerHeight)
    }
    measure()
    window.addEventListener('resize',measure)
    return ()=>window.removeEventListener('resize',measure)
  },[])

  useEffect(()=>{ if(hoverId) setPreviewShown(hoverId) },[hoverId])

  useEffect(()=>{
    reducedMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if(reducedMotion.current){ setRevealed(true); return }
    const el = sectionHeadRef.current
    if(!el) return
    const io = new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{ if(entry.isIntersecting){ setRevealed(true); io.disconnect() } })
    },{threshold:0.15})
    io.observe(el)
    return ()=>io.disconnect()
  },[])

  useEffect(()=>{
    const el = personalHeadRef.current
    if(!el) return
    const io = new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{ if(entry.isIntersecting){ setPersonalRevealed(true); io.disconnect() } })
    },{threshold:0.15})
    io.observe(el)
    return ()=>io.disconnect()
  },[])

  // Nobody discovers "hover to preview, click to see it installed" from a line
  // of copy alone — we learned that the hard way. Show it happening once,
  // unprompted, on the first project, instead of just telling people. The
  // menu opens centered — its natural "look at me" position — with only the
  // spotlight pulse active (small, contained). The full-screen preview only
  // fades in once the dock movement starts, so it opens into the space the
  // menu is vacating instead of colliding with it mid-center.
  useEffect(()=>{
    if(reducedMotion.current){ setMenuDocked(true); return }
    if(!revealed || hasInteracted) return
    const activateTimer=setTimeout(()=>{
      if(hasInteracted) return
      setMenuDocked(true)
      setHoverId(projects[0].id)
    },1300)
    const closeTimer=setTimeout(()=>{ if(!hasInteracted) setHoverId(null) },3600)
    return ()=>{ clearTimeout(activateTimer); clearTimeout(closeTimer) }
  },[revealed,hasInteracted])

  // If the visitor jumps in before the demo finishes, don't leave the menu
  // stranded in the center — dock it immediately so their click lands where
  // they expect.
  useEffect(()=>{ if(hasInteracted) setMenuDocked(true) },[hasInteracted])

  useEffect(()=>{
    let raf=null
    const update=()=>{
      raf=null
      const track=trackRef.current, menu=menuLayerRef.current, bg=bgLayerRef.current
      if(!track || !menu || !bg) return
      if(window.innerWidth<=900){ menu.style.transform=''; bg.style.transform=''; return }
      const navH=78
      const stageH=window.innerHeight-navH
      const rect=track.getBoundingClientRect()
      const scrollable=rect.height-window.innerHeight
      const p=scrollable<=0?0:Math.min(1,Math.max(0,-rect.top/scrollable))
      setActiveIndex(Math.min(projects.length-1,Math.floor(p*projects.length*0.999)))
      // Functional positioning always runs — scrolling must reveal every
      // project regardless of motion preference. Only the parallax speed
      // differential (the decorative "drift" between layers) is disabled
      // for prefers-reduced-motion, by moving both layers at the same rate.
      const menuRange=Math.max(0,menu.scrollHeight-stageH)
      const bgRange=Math.max(0,bg.scrollHeight-stageH)
      const bgFactor=reducedMotion.current?1:0.78
      menu.style.transform=`translateY(${-p*menuRange}px)`
      bg.style.transform=`translateY(${-p*bgRange*bgFactor}px)`
    }
    const onScroll=()=>{ if(raf) return; raf=requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll',onScroll,{passive:true})
    window.addEventListener('resize',onScroll)
    return ()=>{ window.removeEventListener('scroll',onScroll); window.removeEventListener('resize',onScroll); if(raf) cancelAnimationFrame(raf) }
  },[])

  const focusProject=(p)=>{
    setHoverId(null)
    if(document.startViewTransition && !reducedMotion.current) document.startViewTransition(()=>setFocusedId(p.id))
    else setFocusedId(p.id)
  }
  const unfocus=()=>{
    if(document.startViewTransition && !reducedMotion.current) document.startViewTransition(()=>setFocusedId(null))
    else setFocusedId(null)
  }

  useEffect(()=>{
    if(!focused) return
    const onKey=(e)=>{ if(e.key==='Escape') unfocus() }
    window.addEventListener('keydown',onKey)
    return ()=>window.removeEventListener('keydown',onKey)
  },[focused])

  // Every new photo opens flat — a leftover zoom/pan from the previous one
  // would be disorienting.
  useEffect(()=>{ setZoomed(false); setPan({x:0,y:0}) },[focusedId])

  const ZOOM_SCALE = 3
  const PAN_LIMIT = 160

  const onFocusTouchStart=(e)=>{
    const t=e.touches[0]
    touchRef.current={startX:t.clientX,startY:t.clientY,startTime:Date.now(),moved:false,panBase:{...pan}}
    if(zoomed) setPanning(true)
  }
  const onFocusTouchMove=(e)=>{
    if(!zoomed) return
    const t=e.touches[0]
    const dx=t.clientX-touchRef.current.startX
    const dy=t.clientY-touchRef.current.startY
    if(Math.abs(dx)>6||Math.abs(dy)>6) touchRef.current.moved=true
    const clamp=(v)=>Math.max(-PAN_LIMIT,Math.min(PAN_LIMIT,v))
    setPan({x:clamp(touchRef.current.panBase.x+dx),y:clamp(touchRef.current.panBase.y+dy)})
  }
  const onFocusTouchEnd=(e)=>{
    setPanning(false)
    const dt=Date.now()-touchRef.current.startTime
    if(touchRef.current.moved || dt>=400) return
    const t=e.changedTouches[0]
    const now=Date.now()
    const dx=t.clientX-lastTapRef.current.x
    const dy=t.clientY-lastTapRef.current.y
    const isDoubleTap = now-lastTapRef.current.time<320 && Math.hypot(dx,dy)<40
    if(isDoubleTap){
      if(zoomed){
        setZoomed(false); setPan({x:0,y:0})
      } else {
        const rect=e.currentTarget.getBoundingClientRect()
        const xPct=((t.clientX-rect.left)/rect.width)*100
        const yPct=((t.clientY-rect.top)/rect.height)*100
        setZoomOrigin(`${xPct}% ${yPct}%`)
        setZoomed(true)
      }
      setZoomHintDismissed(true)
      lastTapRef.current={time:0,x:0,y:0}
    } else {
      lastTapRef.current={time:now,x:t.clientX,y:t.clientY}
    }
  }

  return <>
    <header className="nav">
      <a className="brand" href="#inicio" aria-label="Arte y Madera inicio"><img className="brandLogo" src="assets/Logo%20Arte%20y%20Madera-18.svg" alt="Arte y Madera"/></a>
      <nav><a href="#coleccion">Colección</a><a href="#proceso">Cómo se hace</a><a href="#personalizacion">Personalización</a></nav>
      <a className="navCta" href="#contacto">Solicitar propuesta <span>↗</span></a>
    </header>

    <main>
      <section className="hero" id="inicio" style={{backgroundImage:"url('assets/render-Entre-mangos.png')"}}>
        <div className="heroScrim"></div>
        <div className="heroCopy">
          <p className="eyebrow">Avisos premium en madera · Hechos a medida</p>
          <h1>El nombre de tu lugar merece <em>distinción.</em></h1>
          <p className="heroText">Diseñamos y fabricamos piezas únicas que convierten una entrada en parte de la identidad del lugar.</p>
          <div className="heroActions"><a className="button cream" href="#coleccion">Explorar colección <span>↓</span></a><a className="textLink light" href="#proceso">Conocer el proceso</a></div>
        </div>
        <div className="heroTag"><span>01</span><strong>Entre Mangos</strong><small>Diseño personalizado · Instalación</small></div>
      </section>

      <section className="manifesto">
        <p className="eyebrow">No es un aviso más</p>
        <h2>Una pieza creada para que <span>tu lugar</span> sea inconfundible.</h2>
        <p>El diseño nace del nombre, el carácter y el entorno. La madera es el medio; la identidad es el resultado — pensada para tu proyecto, sea cual sea su escala.</p>
      </section>

      <section className="showcase" id="coleccion">
        <div className={`sectionHead ${revealed?'is-visible':''}`} ref={sectionHeadRef}><div><p className="eyebrow">Colección / Proyectos</p><h2>El aviso y<br/><em>su lugar.</em></h2></div><p className="sectionIntro">Recorra la colección con el scroll. Pase el cursor sobre un aviso para verlo en detalle y haga clic para ver dónde quedó instalado.</p></div>
        <div className="showcaseTrack" ref={trackRef} style={{height:trackHeight?`${trackHeight}px`:`${projects.length*58}vh`}}>
          <div className="showcaseStage">
            <div className="stageBg" ref={bgLayerRef}>{projects.map(p=><div key={p.id} className={`stageBgItem ${!p.context?'no-context':''}`} style={p.context?{backgroundImage:`url(${p.context})`}:undefined}></div>)}</div>
            <div className="stageScrim"></div>
            {/* The clipping viewport must stay put while only the inner track
                moves — translating the clip box itself would drag the visible
                window along with the content, hiding every item past the first
                screenful. */}
            <div className={`stageMenu ${focused?'is-collapsed':''} ${menuDocked?'is-docked':''}`}>
              <div className="stageMenuTrack" ref={menuLayerRef}>
                {projects.map((p,i)=><button key={p.id} className={`stageItem ${i===activeIndex&&!focused?'is-near':''} ${focusedId===p.id?'is-source':''} ${!hasInteracted&&i===0?'is-spotlight':''}`} onMouseEnter={()=>{setHoverId(p.id);setHasInteracted(true)}} onMouseLeave={()=>setHoverId(null)} onClick={()=>{focusProject(p);setHasInteracted(true)}}>
                  <span className="stageItemBlur" style={p.context?{backgroundImage:`url(${p.context})`}:undefined}></span>
                  <span className="stageItemThumb"><img src={p.design} alt=""/></span>
                  <span className="stageItemName">{p.name}</span>
                </button>)}
              </div>
            </div>

            {!focused && <div className={`stageHint ${hasInteracted?'is-done':''}`}><span className="stageHintCursor"></span>Pase el cursor sobre un aviso · haga clic para verlo instalado</div>}

            <div className={`stagePreview ${hoverId && !focused ? 'is-active':''}`}>
              {previewProject && <>
                <img src={previewProject.design} alt={previewProject.name}/>
                <span className="stagePreviewName">{previewProject.name}</span>
              </>}
            </div>

            {focused && <div className="stageFocus">
              <div className={`stageFocusBackdrop ${!focused.context?'no-context':''}`} style={focused.context?{backgroundImage:`url(${focused.context})`}:undefined}></div>
              <img
                src={focused.context||focused.design}
                alt={focused.name}
                className={`${zoomed?'is-zoomed':''} ${panning?'is-panning':''}`}
                style={{
                  ...(!focused.context?{objectFit:'contain'}:undefined),
                  transformOrigin:zoomOrigin,
                  transform:zoomed?`translate(${pan.x}px,${pan.y}px) scale(${ZOOM_SCALE})`:undefined,
                }}
                onTouchStart={onFocusTouchStart}
                onTouchMove={onFocusTouchMove}
                onTouchEnd={onFocusTouchEnd}
              />
              {!zoomHintDismissed && <div className="stageZoomHint"><span className="stageZoomHintIcon">⊕</span>Doble toque para ampliar</div>}
              <div className="stageFocusScrim"></div>
              <button className="stageBack" onClick={unfocus} aria-label="Volver al menú de la colección">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11"/></svg>
              </button>
              <div className="stageFocusInfo">
                <p className="eyebrow">{focused.type} · {focused.style}{!focused.context && ' · Diseño'}</p>
                <h3>{focused.name}</h3>
                <p>{focused.desc}</p>
                <a className="button cream" href={whatsappUrl(focused.name)} target="_blank" rel="noreferrer">Quiero cotizar un aviso así <span>↗</span></a>
              </div>
            </div>}
          </div>
        </div>
      </section>

      <section className="personal" id="personalizacion">
        <div className={`sectionHead ${personalRevealed?'is-visible':''}`} ref={personalHeadRef}><div><p className="eyebrow">Hiperpersonalización</p><h2>No hay dos lugares<br/><em>iguales.</em></h2></div><p className="sectionIntro">Tu pieza puede incorporar nombre, escudo, símbolos, tipografía, colores, relieve y composición. No elegimos una plantilla: construimos una identidad.</p></div>
        <div className={`detailGrid ${personalRevealed?'is-visible':''}`}>
          <div style={{transitionDelay:'0ms'}}>
            <div className="detailVisual"><img src="assets/la-capilla.png" alt="Detalle tipográfico de un aviso Arte y Madera"/></div>
            <span>01</span><h3>Nombre</h3><p>La pieza comienza con aquello que hace reconocible al lugar.</p>
          </div>
          <div style={{transitionDelay:'120ms'}}>
            <div className="detailVisual"><img src="assets/SANTA%20ANA.png" alt="Detalle de ornamento y símbolos de un aviso Arte y Madera"/></div>
            <span>02</span><h3>Diseño</h3><p>Composición, proporción, símbolos y tipografía pensados para cada proyecto.</p>
          </div>
          <div style={{transitionDelay:'240ms'}}>
            <div className="detailVisual"><img src="assets/bochica.png" alt="Detalle de madera y relieve de un aviso Arte y Madera"/></div>
            <span>03</span><h3>Materia</h3><p>Madera, capas, relieve y acabados que aportan presencia física.</p>
          </div>
          <div style={{transitionDelay:'360ms'}}>
            <div className="detailVisual detailVisual--photo"><img src="assets/render-ion.png" alt="Aviso instalado en la entrada de un proyecto"/></div>
            <span>04</span><h3>Entorno</h3><p>Una escala y una presencia pensadas para el lugar donde será instalada.</p>
          </div>
        </div>
      </section>

      <section className="process" id="proceso"><div className="processVisual"><img src="assets/alto-de-la-palma.png" alt="Detalle de aviso Alto de la Palma"/></div><div className="processCopy"><p className="eyebrow">Del concepto a la pieza</p><h2>Diseño que se convierte en <em>materia.</em></h2><div className="steps"><div><b>01</b><h3>Imaginamos</h3><p>Entendemos el lugar, el nombre y la personalidad que quieres transmitir.</p></div><div><b>02</b><h3>Diseñamos</h3><p>Desarrollamos una propuesta visual única para tu proyecto.</p></div><div><b>03</b><h3>Fabricamos</h3><p>Convertimos el diseño en una pieza física con volumen, detalle y acabado.</p></div><div><b>04</b><h3>Instalamos</h3><p>La pieza encuentra su lugar y se convierte en parte de la entrada.</p></div></div></div></section>

      <section className="cta" id="contacto"><p className="eyebrow">Tu lugar ya tiene un nombre</p><h2>Ahora hagamos que <em>se note.</em></h2><p>Cuéntanos qué lugar quieres identificar. Cada propuesta se diseña a tu medida — sin compromiso.</p><div className="ctaActions"><a className="button cream" href={whatsappUrl()} target="_blank" rel="noreferrer">Agenda tu consulta <span>↗</span></a><a className="button light" href="tel:+573002658782">Llamar ahora <span>↗</span></a></div><small>WhatsApp o llamada · 300 265 8782</small></section>
    </main>

    <footer><div className="brand"><img className="brandLogo" src="assets/Logo%20Arte%20y%20Madera-18.svg" alt="Arte y Madera"/></div><p>Avisos premium en madera · Diseño personalizado</p><span>© 2026 Arte y Madera</span></footer>
  </>
}

createRoot(document.getElementById('root')).render(<App />)
