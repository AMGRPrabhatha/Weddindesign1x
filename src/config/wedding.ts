export type Theme = 'silk' | 'royal'
export const themes = {
 silk:{name:'Silk Garden', paper:'#f0e9da', ink:'#304a3b', ribbon:'#d5cbb6', accent:'#a29a71', background:'#e5e6da', label:'A botanical keepsake'},
 royal:{name:'Royal Letter',paper:'#f3e6d2',ink:'#654834',ribbon:'#b98d4e',accent:'#ad8047',background:'#e9ddcb',label:'A gilded keepsake'}
} as const
// These details are fictional placeholders. Replace them with the couple’s confirmed event details before publication.
export const wedding = {
 couple:['Amara','Julian'] as const,
 monogram:'A J',
 date:'2027-11-20T16:00:00+05:30',
 end:'2027-11-20T22:00:00+05:30',
 timezone:'Asia/Colombo',
 displayDate:'Saturday, 20 November 2027',
 place:'The Garden Pavilion',
 region:'Colombo, Sri Lanka',
 address:'Illustrative venue · exact address to be confirmed',
 mapUrl:'https://www.google.com/maps/search/?api=1&query=Colombo%2C+Sri+Lanka',
 invitation:'Together with our families, we invite you to an evening in the garden, celebrating a new chapter and all the beautiful people who helped us reach it.',
 tagline:'In the company of those we love.',
 story:[
 {year:'2019',title:'The first hello',text:'A little conversation that unexpectedly became our favourite part of the day.'},
 {year:'2023',title:'An adventure for two',text:'Many miles, slow Sundays, and countless moments that felt like home.'},
 {year:'2026',title:'The question',text:'A quiet promise to choose each other, now and always.'}
 ],
 schedule:[{time:'15:30',title:'Guest arrival',detail:'A moment to greet familiar faces.'},{time:'16:00',title:'The ceremony',detail:'Join us as we exchange vows.'},{time:'17:15',title:'Garden reception',detail:'Drinks, photographs and conversation.'},{time:'19:00',title:'Dinner & dancing',detail:'A long table and a night to remember.'}],
 gallery:[{src:'/assets/wedding-royal-walk-poster.jpg',alt:'Illustrative stock photograph of a bride and groom walking down villa stairs',caption:'A story for two'},{src:'/assets/gallery-garden.svg',alt:'Original illustration of a sunlit garden pavilion',caption:'A place to gather'},{src:'/assets/gallery-flowers.svg',alt:'Original illustration of a hand-tied bridal bouquet and paper ribbon',caption:'Little things, lovingly chosen'}],
 attire:'Garden formal. Light, comfortable fabrics and soft seasonal shades are welcome.',
 gifts:'Your presence is the only gift we could ask for.',
 faq:[] as {question:string;answer:string}[],
 accommodation:'',
 contact:'', // Add an approved contact address; no demo mail sent.
 rsvp:{deadline:'Please respond by 1 November 2027',maxGuests:4,endpoint:''},
} as const
export function themeFromUrl(url = location.href):Theme {return new URL(url).searchParams.get('theme')==='silk'?'silk':'royal'}
