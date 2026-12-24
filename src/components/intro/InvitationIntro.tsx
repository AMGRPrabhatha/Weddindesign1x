import {Component,lazy,Suspense,useCallback,useEffect,useRef,useState,type ReactNode} from 'react'
import gsap from 'gsap'
import {duration} from '../../config/domain'
import {themes,wedding,type Theme} from '../../config/wedding'
const Scene=lazy(()=>import('./StationeryScene'))
class SceneBoundary extends Component<{children:ReactNode;fallback:ReactNode;onError:()=>void},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return{failed:true}}componentDidCatch(){this.props.onError()}render(){return this.state.failed?this.props.fallback:this.props.children}}
function canWebGL(){if(new URL(location.href).searchParams.get('renderer')==='css')return false;try{const c=document.createElement('canvas');const gl=c.getContext('webgl2');if(!gl)return false;gl.getExtension('WEBGL_lose_context')?.loseContext();return true}catch{return false}}
function Fallback({theme,opening}:{theme:Theme;opening:boolean}){return <div className={'fallback '+theme+(opening?' opening':'')} aria-hidden="true"><div className="fold-paper"><div className="inner-print"><span>TOGETHER WITH OUR FAMILIES</span><strong>{wedding.couple.join(' & ')}</strong><p>{wedding.displayDate}</p></div><div className="fold-top"/><div className="fold-bottom"/><div className="fold-left"/><div className="fold-right"/>{theme==='silk'?<div className="css-ribbon"><i/><b/><i/><em/><em/></div>:<div className="css-seal">{wedding.monogram}</div>}</div></div>}
export default function InvitationIntro({theme,onChoose,onReveal}:{theme:Theme;onChoose:(t:Theme)=>void;onReveal:()=>void}){
 const [opening,setOpening]=useState(false),[webgl,setWebgl]=useState(canWebGL),[ready,setReady]=useState(false)
 const sceneClock=useRef(0),invalid=useRef<()=>void>(()=>{}),started=useRef(false),done=useRef(false),tween=useRef<gsap.core.Tween|null>(null),stage=useRef<HTMLDivElement>(null),photoCrossfade=useRef<HTMLDivElement>(null),button=useRef<HTMLButtonElement>(null)
 const show=useCallback(()=>{if(done.current)return;done.current=true;tween.current?.kill();onReveal()},[onReveal])
 const register=useCallback((fn:()=>void)=>{invalid.current=fn;setReady(true)},[])
 const fallback=useCallback(()=>{setWebgl(false);setReady(true)},[])
 useEffect(()=>{button.current?.focus({preventScroll:true});return()=>{tween.current?.kill()}},[])
 useEffect(()=>{if(!webgl||ready)return;const timeout=window.setTimeout(fallback,9000);return()=>clearTimeout(timeout)},[webgl,ready,theme,fallback])
 function choose(t:Theme){if(t!==theme){if(webgl)setReady(false);onChoose(t)}}
 function open(){if(started.current||done.current)return;started.current=true;if(matchMedia('(prefers-reduced-motion: reduce)').matches){show();return}setOpening(true);const timer={t:0};tween.current=gsap.to(timer,{t:duration(theme),duration:duration(theme),ease:'none',onUpdate:()=>{sceneClock.current=timer.t;invalid.current();stage.current?.setAttribute('data-progress',timer.t.toFixed(3));if(stage.current){const start=duration(theme)-.55;stage.current.style.opacity=String(1-Math.max(0,Math.min(1,(timer.t-start)/.55))) }if(photoCrossfade.current&&theme==='royal')photoCrossfade.current.style.opacity=String(Math.max(0,Math.min(1,(timer.t-3.4)/.7)))},onComplete:show})}
 const loading=webgl&&!ready
 const label=opening?'Opening your invitation…':loading?'Preparing your invitation…':'Tap to open invitation'
 const openButton=<button ref={button} aria-label={label} className={theme==='royal'?'royal-seal-target':'open-button'} onClick={open} disabled={opening||loading}>{theme==='royal'?<span className="royal-open-hint">{opening?'Opening…':loading?'Preparing your invitation…':'Touch the seal to open'}</span>:<>{label}<span className="arrow-icon" aria-hidden="true"/></>}</button>
 return <main className="intro" data-opening={opening} data-renderer={webgl?'webgl':'css'} data-scene-status={loading?'loading':'ready'}>
 <div className="intro-grain" aria-hidden="true"/>{theme==='royal'&&<div ref={photoCrossfade} className="royal-preview-crossfade" aria-hidden="true"/>}
 <header className="intro-top"><span className="little-monogram">{wedding.monogram}</span><span className="eyebrow">{theme==='royal'?'A private invitation':'The wedding invitation'}</span><button className="skip" onClick={show}>Skip <span className="arrow-icon" aria-hidden="true"/></button></header>
 {theme==='silk'&&<div className="intro-message"><p className="eyebrow">A letter for you</p><h1>{wedding.couple.join(' & ')}</h1><p>With love, sealed and sent.</p></div>}
 <div className="scene-shell" ref={stage} data-progress="0" data-testid="stationery-stage" aria-busy={loading}>
 <div className="scene-viewport" data-loading={loading}>{webgl?<SceneBoundary key={theme} onError={fallback} fallback={null}><Suspense fallback={null}><Scene theme={theme} clock={sceneClock} register={register} onError={fallback}/></Suspense></SceneBoundary>:<Fallback theme={theme} opening={opening}/>}</div>
 {loading&&<div className="scene-load-status" role="status"><span className="scene-load-monogram" aria-hidden="true">{wedding.monogram}</span><span>Preparing your invitation…</span></div>}
 {theme==='royal'&&openButton}</div>
 {theme==='silk'&&<div className="intro-actions">{openButton}<p className="intro-sub">{opening?'A moment, please.':'A keepsake made for you.'}</p></div>}
 <footer className="theme-select"><span>Choose stationery</span><div>{(['royal','silk'] as const).map(t=><button disabled={opening} key={t} aria-pressed={theme===t} onClick={()=>choose(t)}><i style={{background:themes[t].ribbon}}/>{themes[t].name}</button>)}</div></footer>
 </main>
}