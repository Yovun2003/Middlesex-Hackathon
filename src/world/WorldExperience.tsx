import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react'
import { canRenderWebGL } from '../geo'
import { publicIncidents, type State } from '../model'
import { focusIncident, useWorld } from './state'

const WorldScene = lazy(() => import('./WorldScene'))
const GeoMap = lazy(() => import('../GeoMap'))
const asset = (name: string) => `${import.meta.env.BASE_URL}${name}`

class WorldBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { useWorld.setState({ graphicsFailed: true, mode: '2d' }) }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

export function WorldExperience({ state, publicMap = false }: { state: State; publicMap?: boolean }) {
  const [supported] = useState(canRenderWebGL)
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const mode = useWorld(s => s.mode); const destination = useWorld(s => s.destination)
  const kind = useWorld(s => s.kind)
  const explore = useWorld(s => s.explore); const graphicsFailed = useWorld(s => s.graphicsFailed); const selectedId = useWorld(s => s.incidentId)
  const id = useRef(crypto.randomUUID())
  const incidents = publicIncidents(state)
  const selected = incidents.find(i => i.id === selectedId)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const changed = () => setReduced(media.matches)
    media.addEventListener('change', changed)
    return () => media.removeEventListener('change', changed)
  }, [])
  const select = (id: string) => focusIncident(state, id)
  const poster = <div className="world-poster"><img src={asset('mauritius-relief.webp')} width="840" height="980" alt="Relief of Mauritius" /><span role="status">{graphicsFailed || !supported ? 'Relief view · reporting remains available' : 'Preparing the Mauritius environment…'}</span></div>
  const map = <Suspense fallback={poster}><GeoMap incidents={incidents.map(i => ({ id: i.id, town: i.town, title: i.title, tone: ({ red: 'critical', amber: 'response', blue: 'leak', green: 'verified' } as const)[i.tone] }))} selectedId={selectedId} onSelect={select} /></Suspense>
  const show2d = publicMap || mode === '2d' || !supported || graphicsFailed
  return <section className="persistent-world" tabIndex={explore ? 0 : -1} aria-label={explore ? 'Shared Mauritius environment. Arrow keys turn and tilt; plus and minus zoom; Home returns to the island.' : 'Shared Mauritius environment'} data-world-id={id.current} data-camera-destination={destination} data-world-kind={kind} onKeyDown={event => {
    if (event.target !== event.currentTarget || !explore) return
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '=', '-'].includes(event.key)) { event.preventDefault(); useWorld.getState().nudge(event.key) }
    if (event.key === 'Home') { event.preventDefault(); useWorld.getState().overview() }
  }}>
    <div className="world-render" style={{ visibility: show2d ? 'hidden' : 'visible' }}>
      {supported && <WorldBoundary fallback={poster}><Suspense fallback={poster}><WorldScene state={state} reduced={reduced} onSelect={select} /></Suspense></WorldBoundary>}
    </div>
    {show2d && <div className="world-map-alternative">{map}</div>}
    {selected && <aside className="world-selected"><span className={`status-text tone-${selected.tone}`}>{selected.label}</span><strong>{selected.town}</strong><p>{selected.summary}</p><button type="button" className="text-button" onClick={() => useWorld.getState().overview()}>Close update</button></aside>}


  </section>
}
