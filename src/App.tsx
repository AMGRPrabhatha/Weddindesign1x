import { useRef, useState } from 'react'
import {themeFromUrl,type Theme} from './config/wedding'
import InvitationIntro from './components/intro/InvitationIntro'
import Invitation from './components/sections/Invitation'
export default function App(){
 const [theme,setTheme]=useState<Theme>(()=>themeFromUrl())
 const [opened,setOpened]=useState(false)
 const [serial,setSerial]=useState(0)
 const hero=useRef<HTMLHeadingElement>(null)
 function choose(value:Theme){setTheme(value);const url=new URL(location.href);url.searchParams.set('theme',value);history.replaceState(null,'',url)}
 function reveal(){setOpened(true);requestAnimationFrame(()=>{window.scrollTo(0,0);hero.current?.focus({preventScroll:true})})}
 function replay(){setOpened(false);setSerial(s=>s+1);window.scrollTo(0,0)}
 return <div className="app" data-theme={theme} data-state={opened?'revealed':'intro'}>
 {!opened?<InvitationIntro key={serial} theme={theme} onChoose={choose} onReveal={reveal}/>:<Invitation theme={theme} headingRef={hero} onReplay={replay}/>}
 </div>
}