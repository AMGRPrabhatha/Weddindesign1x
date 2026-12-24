export function remaining(date:string,now=Date.now()) {
 const delta=Math.max(0,Math.floor((new Date(date).getTime()-now)/1000))
 return {days:Math.floor(delta/86400),hours:Math.floor(delta%86400/3600),minutes:Math.floor(delta%3600/60),seconds:delta%60,expired:new Date(date).getTime()<=now}
}
export type RsvpData={name:string;attendance:string;guests:string;dietary:string;message:string}
export function validateRsvp(data:RsvpData,maxGuests=4) {
 const errors:Partial<Record<keyof RsvpData,string>>={}
 if(data.name.trim().length<2||data.name.trim().length>120)errors.name='Enter a name of 2–120 characters.'
 if(!['yes','no'].includes(data.attendance))errors.attendance='Choose whether you can join us.'
 if(data.attendance==='yes'&&(!/^\d+$/.test(data.guests)||Number(data.guests)<1||Number(data.guests)>maxGuests))errors.guests='Choose a valid guest count.'
 if(data.dietary.length>500)errors.dietary='Please use no more than 500 characters.'
 if(data.message.length>1000)errors.message='Please use no more than 1,000 characters.'
 return errors
}
function escapeIcs(s:string){return s.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,')}
const formatDate=(iso:string)=>new Date(iso).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z/,'Z')
export function createCalendar(info:{date:string;end:string;title:string;place:string}) {
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Wedding3d//Invitation Preview//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:wedding3d-demo-20271120@local','DTSTAMP:'+formatDate(new Date().toISOString()),'DTSTART:'+formatDate(info.date),'DTEND:'+formatDate(info.end),'SUMMARY:'+escapeIcs(info.title),'LOCATION:'+escapeIcs(info.place),'DESCRIPTION:Illustrative wedding invitation. Verify details with the hosts.','END:VEVENT','END:VCALENDAR',''].join('\r\n')
}
export type TimelineTheme='silk'|'royal'
export const duration=(theme:TimelineTheme)=>theme==='silk'?6.3:4.1
export const clamp=(v:number)=>Math.min(1,Math.max(0,v))
export const smooth=(t:number,start:number,end:number)=>{const x=clamp((t-start)/(end-start));return x*x*(3-2*x)}
export function motionAt(theme:TimelineTheme,t:number){
 return theme==='silk'?{release:smooth(t,.38,1.88),fall:smooth(t,1.33,2.13),left:smooth(t,2.1,3.45),right:smooth(t,2.29,3.83),top:smooth(t,3.51,4.46),bottom:smooth(t,3.68,4.72),lift:smooth(t,4.55,5.88),finish:smooth(t,5.72,6.3)}:{release:smooth(t,0,.43),fall:smooth(t,.52,1.27),left:0,right:0,top:smooth(t,.43,1.52),bottom:0,lift:smooth(t,1.46,2.75),finish:smooth(t,3.42,4.1)}
}
