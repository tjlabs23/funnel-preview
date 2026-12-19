'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon = path => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>';
const arrow=icon('M4 12h15m-6-6 6 6-6 6'), play=icon('M6 4v16l14-8z'), check=icon('M4 13l5 5L20 6'), book=icon('M12 6c-4-3-7-2-10-2v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-3 0-6-1-10 2v14');
const key='jj-guide1-book-plan-v2', page=$('#page'), modal=$('#dialog');
const routes=['lesson','narrow','reader','books','gap','test','decide','plan'];
const titles=['Watch JJ’s lesson','Narrow the Idea','Picture your reader','Compare three books','Find the missing piece','Test two promises','Make the call','My book plan'];
const phases=[
 ['Write It.','Turn your idea into a first draft.','Before you spend months writing, find out who would buy your book and why.',
 'Would a Stranger Pay for Your Book?','Watch JJ, then test one idea in six workshops. Finish with a book plan and a decision.',
 'Finish Your First Draft in 30 Days','Turn readers’ questions into chapters and set a writing schedule.'],
 ['Publish It.','Get your book ready to buy.','Your cover makes a promise. The pages have to deliver it, and a reader needs a simple way to buy the book.',
 'Give Readers a Reason to Choose Your Book','Test the title, cover, description and opening pages with likely readers. Revise what confuses them.',
 'Publish Your Book and Know What You Keep','Compare selling options, check the costs per copy and try the purchase from a reader’s phone.',
 'A book ready for readers.','Leave with revised pages, a publishing checklist, a per-copy breakdown and a purchase path you’ve tested.'],
 ['Get Paid.','Find buyers beyond friends and family.','A launch gives people one reason to pay attention. What brings the next reader to your book after launch week?',
 'Find Buyers Beyond Friends and Family','Identify where your readers gather and invite them to read a sample. Track who asks for it.',
 'Launch Your Book and Keep Selling After Week One','Plan your first week. Compare visits, orders and costs, then change one thing and test again.',
 'A plan for your next sale.','Leave with an outreach list, a seven-day launch calendar and a way to tell which efforts are worth repeating.']
];
const steps=[
 [],
 ['List three book ideas. Choose one to test. You’ll use it to find your reader.','The idea to take forward'],
 ['Picture the moment someone goes looking for your book. That moment will help you find competing titles.','Your reader and the change they want'],
 ['Find three published books your reader might buy. Compare what each promises with what buyers say they got.','What readers already have'],
 ['Look for the same frustration in two different reviews. That may be the opening for your book.','A gap worth testing'],
 ['Show two versions of your book idea to five likely readers. Find out which one they’d open and why.','Reader responses'],
 ['Use what you heard to decide whether to write, narrow the idea, rethink it or keep testing.','Your decision']
];
const ideas=[
 ['What do people keep asking you?','Think of an answer you’ve given so often you could forward the same email.','Getting kids out the door on time','Parents whose kids keep missing the bus'],
 ['What problem have you solved?','Think of something you can now do that once felt impossible.','Packing five lunches in one go','Parents who run out of time before school'],
 ['What have you lived through?','Think of a story that would make someone else feel understood.','My first month back at work after maternity leave','A new parent returning to work next week']
];
const all=n=>Array.from({length:n},(_,j)=>j+1), three=all(3), five=all(5);
const saved = () => { try {return JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{return {}} };
const a=saved();
let persistent=true, view='', tab=1, toastTimer;
const val=(id,o=a)=>typeof o[id]==='string'?o[id].trim():'';
const v=(id,o=a)=>esc(val(id,o));
const has=(ids,o=a)=>ids.every(k=>!!val(k,o));
function save(){
 try{localStorage.setItem(key,JSON.stringify(a));persistent=true}catch{persistent=false}
 document.querySelectorAll('.saving').forEach(el=>{el.classList.toggle('fail',!persistent);el.textContent=persistent?(Object.keys(a).some(k=>/^(idea|buyer|reader|moment|tried|paid|result|q|src|gap|method|b|price|offer|proof|A|B|why|history|signal|pref|fit|decision|promise|next|where|reason)/.test(k)&&val(k))?'Saved in this browser':'Saves as you type'):'Storage unavailable. Download your plan before leaving.'});
}
function toast(msg){const el=$('#toast');el.textContent=msg;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,2500)}
const models={
 idea1:ideas[0][2],buyer1:ideas[0][3],idea2:ideas[1][2],buyer2:ideas[1][3],idea3:ideas[2][2],buyer3:ideas[2][3],pick:'1',
 reader:'Working parents of elementary school kids',moment:'It’s 7:55. The bus is coming and nobody can find the other shoe.',tried:'We put a checklist on the fridge. Nobody looked at it.',paid:'One parent bought a family planner and stopped using it after a week.',result:'get everyone out the door by eight without yelling',
 b1:'A Place for Everything · M. Bell',price1:'$16 paperback · Dec 18, sample bookstore',offer1:'Organize every room in a weekend.',proof1:'A parent liked the bins but still had to hunt for school supplies.',
 b2:'The Family Clock · R. Lane',price2:'$12 ebook · Dec 18, sample bookstore',offer2:'Set up routines for the whole family.',proof2:'The schedule made sense, but the evening checklist took an hour.',
 b3:'Ready for the Bus · L. Bright',price3:'$14 paperback · Dec 18, sample bookstore',offer3:'Use a checklist before school.',proof3:'A parent said the morning was already too rushed to add another task.',
 q1:'“Who has an hour to do this every night?”',src1:'The Family Clock, reader review 1',q2:'“By the time we start the list, we’re already late.”',src2:'Ready for the Bus, reader review 2',
 gap:'Parents need a shorter routine they can finish the night before.',method:'with a ten-minute routine the night before',counter:'Maybe the issue is bedtime itself. Ask what happened last night.',
 A:'A room-by-room guide to organizing your family’s home.',B:'Get your kids out the door by eight with a ten-minute routine the night before.',
 fit1:'Parent with two school-age kids',pref1:'B',why1:'We were late twice last week. Can I see the ten-minute checklist?',history1:'Tried a wall chart.',signal1:'Asked for a sample',
 fit2:'Parent on an early shift',pref2:'B',why2:'I need a way to get bags ready before bed.',history2:'Bought a planner.',signal2:'Asked for a sample',
 fit3:'Parent of a first grader',pref3:'A',why3:'I need more space for everything, not another schedule.',history3:'Already uses labels.',signal3:'No action',
 fit4:'Parent with a long commute',pref4:'B',why4:'Will this work if I get home at 8 p.m.?',history4:'Skipped a long evening routine.',signal4:'No action',
 fit5:'Parent whose child rides the bus',pref5:'B',why5:'Could we try a page before school tomorrow?',history5:'Lost a permission slip last week.',signal5:'Asked for a sample',
 decision:'Narrow',reason:'Four parents picked the school morning idea. Three asked for a sample. Nobody bought anything yet.',promise:'I help working parents get their kids out the door by eight with a ten-minute routine the night before.',next:'Send the checklist to the three parents on Tuesday. Ask on Friday what they actually used.',where:'The school parent group, with permission.'
};
const chosen=(o=a)=>val('idea'+val('pick',o),o);
const bookFields=i=>['b','price','offer','proof'].map(k=>k+i);
const personFields=i=>['fit','pref','why','history','signal'].map(k=>k+i);
const complete=(i,o=a)=>[
 false,three.every(j=>has(['idea'+j,'buyer'+j],o))&&!!chosen(o),
 has(['reader','moment','tried','paid','result'],o),
 three.every(j=>has(bookFields(j),o)),has(['q1','src1','q2','src2','gap','method'],o),
 has(['A','B'],o)&&five.every(j=>has(personFields(j),o)),
 has(['decision','reason','promise','next','where'],o)
][i];
function counts(o=a){
 const books=three.filter(j=>has(bookFields(j),o)).length;
 const people=five.filter(j=>has(personFields(j),o));
 const count=(field,answer)=>people.filter(j=>val(field+j,o)===answer).length;
 return {books,n:people.length,A:count('pref','A'),B:count('pref','B'),none:count('pref','Neither'),samples:count('signal','Asked for a sample'),sales:count('signal','Bought a copy')};
}
function tally(o=a){
 const c=counts(o);
 return c.n?c.n+' of 5 interviews recorded · A '+c.A+' · B '+c.B+' · Neither '+c.none+'<br>'+c.samples+' sample requests · '+c.sales+' purchases':'No complete interviews yet. Record each reader’s choice, reason and action to see the tally.';
}
function suggestion(o=a){
 if(!has(['reader','result'],o))return '';
 const trim=s=>s.replace(/[.!?]+$/,'');
 return 'I help '+trim(val('reader',o)).replace(/^Working /,'working ')+' '+trim(val('result',o))+(val('method',o)?' '+trim(val('method',o)):'')+'.';
}
function evidence(o=a){
 const c=counts(o);
 if(c.books<3||c.n<5)return 'Still to check: '+[c.books<3?(3-c.books)+' more book'+(c.books===2?'':'s'):'',c.n<5?(5-c.n)+' more reader conversation'+(c.n===4?'':'s'):''].filter(Boolean).join(' and ')+'. You can make a provisional decision now.';
 if(c.none>Math.max(c.A,c.B))return 'More readers chose neither option. Look at their reasons before rewriting your promise.';
 return (c.A===c.B?'Your two descriptions tied.':('More readers chose '+(c.A>c.B?'A':'B')+' than the other description.'))+(c.sales?' Follow up on what convinced buyers to pay.':' No purchases recorded. Interest still needs a buying test.');
}
const see=(n,label='See a completed example')=>'<button class="sample" data-example="'+n+'">'+book+label+'</button>';
const link=(url,label,cls='btn')=>'<a href="#'+url+'" class="'+cls+'">'+esc(label)+(cls==='btn'?arrow:'')+'</a>';
const back=(url,label)=>'<a href="#'+url+'" class="back">'+arrow+label+'</a>';
const cap=(s)=>'<span class="micro">'+s+'</span>';
const result=(title,body)=>'<section class="output">'+cap(title)+'<div class="data">'+body+'</div></section>';
function home(i){
 const p=phases[i],n=i*2+1;
 
 const tabs=phases.map((x,j)=>'<a href="#'+(j?'phase-'+(j+1):'map')+'" class="phase '+(i===j?'on':'')+'" '+(i===j?'aria-current="page"':'')+'><div><small>Phase '+(j+1)+'</small><strong>'+x[0]+'</strong></div></a>').join('');
 const guides=[0,1].map(k=>'<div class="guide"><span class="cap">Guide 0'+(n+k)+'</span><div><strong>'+(n+k===1?link('lesson',p[3],'guideLink'):p[3+k*2])+'</strong><p>'+p[4+k*2]+'</p></div></div>').join('');
 return '<div class="home"><div class="welcome"><h1>Write It. Publish It. Get Paid!</h1><p>Three phases &nbsp; / &nbsp; Six guides &nbsp; / &nbsp; One book</p></div><div class="phases">'+tabs+'</div>'+
 '<div class="opening"><div class="phasebody"><h2>'+p[1]+'</h2><p class="lead">'+p[2]+'</p><div class="guides">'+guides+'</div>'+
 '<div class="actions">'+(i?link('map','Back to Write It.')+link(i===1?'phase-3':'lesson',i===1?'Preview Get Paid.':'Watch JJ’s lesson','textlink'):primaryAction()+see(7,'See a finished plan'))+'</div></div>'+
 (i?'<section class="phaseout">'+cap('What you’ll take with you')+'<h2>'+p[7]+'</h2><p>'+p[8]+'</p><p class="caption">This preview includes the phase introductions and Guide 1.</p></section>':
 '<div class="teaser"><a class="watch"  href="#lesson"><img src="media/teacher.jpg" alt="JJ Smith teaching her author course"><span class="watchtext"><span class="play">'+play+'</span><span><b>Watch JJ’s lesson</b><small>Guide 1 &nbsp; · &nbsp; 3:25 &nbsp; · &nbsp; Digital twin</small></span></span></a><span class="caption">This sample includes Guide 1. Open the syllabus for the full course outline.</span></div>')+
 '</div><details class="routetip"><summary>Already writing or published?</summary><p><b>Draft in progress?</b> Test three angles on the book you’re writing. Keep the chapters that deliver what readers want.</p><p><b>Already published?</b> Preview Get Paid. to check your sales approach. Use Guide 1 to see whether readers understand why they’d buy the book.</p><p>The full course follows a flexible 90-day plan. For a novel or memoir, test the experience your reader wants from the story.</p></details></div>';
}
function lesson(){
 return '<div class="workspace wide"><div class="bar">'+crumb('Video lesson')+'<button data-syllabus class="textlink">View all 6 workshops</button></div><h1>Would a Stranger Pay for Your Book?</h1><div class="lesson"><div><div class="player"><video playsinline preload="metadata" poster="media/teacher.jpg" aria-label="JJ Smith on why strangers buy books"></video><div class="loading" role="status">Loading lesson…</div></div>'+chapterLinks()+'<div class="between"><span class="caption">JJ Smith’s digital twin &nbsp; · &nbsp; 3:25 &nbsp; · &nbsp; Captioned</span>'+see(7,'See the finished plan')+'</div></div>'+
 '<div class="handoff"><div class="takeaway"><b>Listen for the difference</b><p>“Sounds great” or “What do I put in the blender?” Which response tells you what belongs in the book?</p></div>'+
 cap('Up next &nbsp; / &nbsp; Workshop 1 of 6')+'<h2>Narrow the Idea</h2><p class="lead">List three book ideas. Choose one to test.</p>'+link('narrow','Narrow the Idea')+'</div></div></div>';
}

function field(id,label,ph='',kind='input',note=''){
 const props=' id="'+id+'" data-input="'+id+'" placeholder="'+esc(ph)+'"';
 const input=Array.isArray(kind)?'<select id="'+id+'" data-input="'+id+'"><option value="">Choose…</option>'+kind.map(s=>'<option '+(val(id)===s?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select>':(kind==='text'||ph.length>26)?'<textarea rows="2"'+props+'>'+esc(a[id])+'</textarea>':'<input'+props+' value="'+esc(a[id])+'">';
 return '<label class="control"><b>'+esc(label)+'</b>'+(note?'<small>'+esc(note)+'</small>':'')+input+'</label>';
}
const partNames=[[],['Idea 1','Idea 2','Idea 3','Pick one'],['The reader','The goal'],['Book 1','Book 2','Book 3'],['Two reviews','Your angle'],['A / B','1','2','3','4','5'],['Decision','Next move']];
const partIds=n=>n===5?[0,...five]:all(partNames[n].length);
function needed(n,j=tab){
 return [[],j===4?['pick']:['idea'+j,'buyer'+j],j===1?['reader','moment']:['tried','paid','result'],bookFields(j),j===1?['q1','src1','q2','src2']:['gap','method'],j?personFields(j):['A','B'],j===1?['decision','reason']:['promise','where','next']][n];
}
function tabs(n){
 return (n===5?'<p class="hint readers">Start with A and B. Then choose a reader number.</p>':'')+'<div class="rowtabs part'+n+'" aria-label="Parts of this workshop">'+partIds(n).map((j,index)=>{
 const text=partNames[n][index],done=has(needed(n,j));
 return '<button data-tab="'+j+'" aria-pressed="'+(tab===j)+'" class="'+(tab===j?'sel':done?'filled':'')+'" aria-label="'+(n===5&&j?'Reader '+j:text)+'">'+text+'</button>';
 }).join('')+'</div>';
}
function area(n){
 if(n===1)return tab<4?more(tab+1,tab===3?'Compare my ideas':'Idea '+(tab+1)):'';
 if(n===3&&tab<3)return more(tab+1,'Book '+(tab+1));
 if(n===5&&tab<5)return more(tab+1,'Reader '+(tab+1));
 if(tab===1&&[2,4,6].includes(n))return more(2,partNames[n][1]);
 return '';
}
function resumePart(n){
 const firstGap=partIds(n).find(i=>!has(needed(n,i)));
 const prev=Number(a['part'+n]);
 if(firstGap===undefined)return n===1?4:partIds(n)[0];
 return partIds(n).includes(prev)&&!has(needed(n,prev))?prev:firstGap;
}
function primaryAction(){
 if(numberOfSteps()===6)return link('plan','Review my book plan');
 const started=all(6).some(j=>notes(j,a));
 if(started){
  let next=routes.indexOf(a.last);
  if(next<1||next>6||complete(next))next=all(6).find(j=>!complete(j));
  return link(routes[next],'Resume workshop '+next);
 }
 if(a.watched)return link('narrow','Narrow the Idea');
 return link('lesson',a.position>4&&a.position<200?'Resume at '+clock(a.position):'Start Guide 1');
}

const more=(j,txt)=>'<button class="btn" data-tab="'+j+'">'+txt+arrow+'</button>';
function choices(id,items){
 return '<div class="choices">'+items.map(([code,main,sub])=>'<label class="option"><input type="radio" name="'+id+'" value="'+esc(code)+'" data-input="'+id+'" '+(val(id)===String(code)?'checked':'')+'><span><b>'+esc(main)+'</b><small>'+esc(sub)+'</small></span></label>').join('')+'</div>';
}
function prompt(n){
 const t=tab;
 if(n===1){
 if(t===4){
 const ready=three.filter(j=>has(['idea'+j,'buyer'+j]));
 return tabs(n)+'<h2>Which reader can you reach this week?</h2><p class="muted">Pick the idea you can test with a real person first.</p>'+
 (ready.length?choices('pick',ready.map(j=>[j,val('idea'+j),val('buyer'+j)])):'')+
 (ready.length<3?'<p class="soft">Add an idea and a reader to each of the three prompts to compare them here.</p><button class="textlink" data-tab="'+three.find(j=>!ready.includes(j))+'">Fill in the next idea</button>':'');
 }
 const it=ideas[t-1];
 return tabs(n)+'<h2>'+it[0]+'</h2><p class="muted">'+it[1]+'</p>'+
 field('idea'+t,'Your book idea',['','e.g. School mornings','e.g. Five easy lunches','e.g. Back to work'][t])+field('buyer'+t,'Who would look for it today?',['','e.g. Rushed parents','e.g. Working parents','e.g. New parents'][t])+
 '<p class="hint">Have a draft? Try three angles on the same book.</p>';
 }
 if(n===2&&t===1)return tabs(n)+'<h2>Who needs this book today?</h2>'+
 field('reader','Who are you writing for?','e.g. working parents of school-age kids')+
 field('moment','What happened the last time they needed help?','e.g. The bus is coming and a shoe is missing.','text');
 if(n===2)return tabs(n)+'<h2>What would a better day look like?</h2>'+
 '<div class="cols">'+field('tried','What have they tried?','e.g. A checklist on the fridge')+field('paid','What did they buy? How do you know?','If unknown, write “Ask my reader”')+'</div>'+
 field('result','What do they want to do instead?','e.g. get everyone out the door on time','input','Start with a verb. We’ll use this in your book promise.')+
 '<details><summary>Writing fiction or memoir?</summary><p>Describe a reading experience. A mystery fan might want to solve a puzzle without reading graphic scenes. Ask which books they chose and what they skipped.</p></details>';
 if(n===3)return tabs(n)+'<h2>What does book '+t+' offer?</h2><p class="muted">Search a bookstore for '+(val('result')?'“'+v('result')+'”':'the result your reader wants')+'. Open a real title and read a buyer’s review.</p>'+
 field('b'+t,'Title, author and where you found it','Book title, author, store or link')+
 '<div class="cols">'+field('price'+t,'Price, format and date','e.g. $14 paperback, Dec 18')+field('offer'+t,'What does the book promise?','What would a reader expect?')+'</div>'+
 field('proof'+t,'What did a buyer say they got?','Include the review or interview source.','text','A listed price alone can’t tell you why someone bought it.');
 if(n===4&&t===1)return tabs(n)+'<h2>What did two readers still need?</h2><p class="muted">Look at mixed or three-star reviews. Copy a short line from each and name its source.</p>'+
 '<div class="cols">'+[1,2].map(i=>'<div>'+field('q'+i,'Reader '+i+'’s exact words',i===1?'“Who has an hour to do this?”':'“We’re already late by then.”','text')+field('src'+i,'Where did you find it?','Title and review link or date')+'</div>').join('')+'</div>';
 if(n===4)return tabs(n)+'<h2>Where could your book help?</h2>'+line(a,'q1')+line(a,'q2')+
 field('gap','What do these comments have in common?','e.g. The routines take too long.')+
 field('method','How could your book help differently?','e.g. with a ten-minute routine the night before','input','Try starting with “with” or “by.” This becomes part of your promise.')+
 field('counter','What else might explain it? (optional)','e.g. Bedtime itself might be the problem.');
 if(n===5){
 if(!t)return tabs(n)+'<h2>Give readers two choices.</h2><p class="muted">Write a broad version first. Then try a more specific result using the gap you found.</p>'+
 field('A','Description A','e.g. Organize your home with a system for busy families.','text')+
 field('B','Description B','e.g. Get out the door by eight with a ten-minute evening routine.','text')+
 (suggestion()?'<button class="textlink" type="button" data-draft="B">Use my draft promise for B</button>':'')+
 '<p class="soft">Ask five people who fit your reader profile. Show both choices without saying which one you prefer. Let them choose neither.</p>'+scriptBox();
 return tabs(n)+'<h2>Reader '+t+' of 5</h2>'+scriptBox()+
 field('fit'+t,'How does this person fit your audience?','e.g. Parent of two kids who ride the bus')+
 '<div class="cols">'+field('pref'+t,'Which would they open?','',['A','B','Neither'])+field('signal'+t,'What did they do?','',['No action','Asked for a sample','Bought a copy'])+'</div>'+
 field('why'+t,'Why? What would they expect or pass on?','Use their words. Include any questions they asked.','text')+
 field('history'+t,'What happened last time? What did they try or buy?','Record what they actually did.');
 }
 if(n===6&&t===1)return tabs(n)+'<h2>What does the evidence support?</h2><p class="muted">'+tally()+'</p><div class="soft">'+evidence()+'</div>'+
 choices('decision',[['Write','Write','Readers want this result and you can deliver it.'],['Narrow','Narrow','One reader or one problem stands out. Test that angle.'],['Rethink','Rethink','The need you heard points to a different book.'],['Keep testing','Keep testing','The evidence is thin or mixed. Gather more before drafting.']])+
 field('reason','Which piece of evidence led you here?','What did someone say, choose or do?','text');
 if(n===6)return tabs(n)+'<h2>What will you do next?</h2>'+
 field('promise','In one sentence, why would a stranger buy your book?','I help…','text')+
 (suggestion()?'<button class="textlink" data-draft="promise">Use the promise from my earlier answers</button>':'')+
 field('where','Where can you reach more of these readers?','e.g. A school parent group')+
 field('next','What’s your next move, and by when?','e.g. Send a sample on Tuesday and follow up on Friday.');
}
function interview(o=a){
 return 'Which book would you open, A, B or neither?\n\nA. '+val('A',o)+'\nB. '+val('B',o)+'\n\nWhat made you choose that? What would you expect inside? What would make you pass?\n\nTell me about the last time you ran into this. What did you try or buy?';
}
function scriptBox(){
 return has(['A','B'])?'<details><summary>Questions to ask each reader</summary><div class="script">'+esc(interview())+'</div><button class="textlink" data-copy>Copy questions and both descriptions</button></details>':'<p class="hint">Your two descriptions will become a ready-to-copy interview script here.</p>';
}
function carry(n){
 const p=chosen(), b=three.map(i=>v('b'+i)).filter(Boolean);
 const route=[
 '', '', p?'Your pick &nbsp; · &nbsp; '+esc(p)+' for '+v('buyer'+val('pick')):'',
 val('reader')?'Your reader &nbsp; · &nbsp; '+v('reader'):'',
 b.length?'Revisit &nbsp; · &nbsp; '+b.join(' &nbsp; / &nbsp; '):'',
 val('gap')?'Gap to test &nbsp; · &nbsp; '+v('gap'):'',
 val('B')?'Your two descriptions &nbsp; · &nbsp; A. '+v('A')+' &nbsp; / &nbsp; B. '+v('B'):''][n];
 return route?'<div class="prior"><b>'+route+'</b></div>':'';
}
function outcome(n,o=a){
 const c=counts(o), s=esc(suggestion(o));
 if(n===1){
 const names=three.filter(j=>val('idea'+j,o)).map(j=>v('idea'+j,o));
 return chosen(o)?'<p class="big">'+esc(chosen(o))+'</p><p>For '+v('buyer'+val('pick',o),o)+'. Next, picture the moment they need it.</p>':names.length?'<p>'+names.join(' &nbsp; / &nbsp; ')+'</p><p class="hint">'+names.length+' of 3 ideas. Choose one to carry into the reader profile.</p>':'Your three ideas will appear here as you type. You’ll choose one to take into the next step.';
 }
 if(n===2)return s?'<p class="big">'+s+'</p><p class="hint">This is your first draft. Compare it with other books next.</p>':v('reader',o)||'Your reader and their goal become the first draft of your book promise.';
 if(n===3)return '<b>'+c.books+' of 3 books compared</b>'+three.filter(j=>val('b'+j,o)).map(j=>'<p>'+v('b'+j,o)+(val('offer'+j,o)?' &nbsp; · &nbsp; '+v('offer'+j,o):'')+'</p>').join('')+'<p class="hint">Use these titles to find unmet needs in the reviews.</p>';
 if(n===4)return (val('gap',o)?'<p>'+v('gap',o)+'</p>':'Two similar complaints give you something to investigate.')+(s&&val('method',o)?'<p class="big">'+s+'</p>':'')+'<p class="hint">Test this idea with readers before treating it as a reason to buy.</p>';
 if(n===5)return '<p>'+tally(o)+'</p><p class="hint">Asking for a sample shows interest. A purchase is a separate action.</p>';
 return '<p class="big">'+(v('decision',o)||'Your call will appear here.')+'</p><p>'+(v('promise',o)||s||'Your book promise and next action go into your plan.')+'</p>'+(val('next',o)?'<p>'+v('next',o)+'</p>':'');
}

const row=(title,content)=>'<div class="row"><strong>'+esc(title)+'</strong><div class="data">'+content+'</div></div>';
const line=(o,k,label)=>val(k,o)?'<p>'+(label?'<b>'+label+' </b>':'')+v(k,o)+'</p>':'';
function notes(n,o){
 let html='';
 if(n===1) html=three.filter(j=>val('idea'+j,o)||val('buyer'+j,o)).map(j=>row(['Idea 1 · A question','Idea 2 · A problem solved','Idea 3 · A lived experience'][j-1]+(val('pick',o)==j?' · Chosen':''),line(o,'idea'+j)+line(o,'buyer'+j,'Reader'))).join('');
 if(n===2)html=line(o,'reader','Reader')+line(o,'moment','The moment')+line(o,'tried','Already tried')+line(o,'paid','Prior spending')+line(o,'result','Desired change');
 if(n===3)html=three.map(j=>{const block=line(o,'b'+j)+line(o,'price'+j)+line(o,'offer'+j,'Promise')+line(o,'proof'+j,'Buyer feedback');return block?row('Book '+j,block):''}).join('');
 if(n===4)html=line(o,'q1')+line(o,'src1','Source')+line(o,'q2')+line(o,'src2','Source')+line(o,'gap','Possible gap')+line(o,'method','Approach')+line(o,'counter','Other explanation');
 if(n===5)html=line(o,'A','A.')+line(o,'B','B.')+five.map(j=>{const block=line(o,'fit'+j)+line(o,'pref'+j,'Choice')+line(o,'why'+j)+line(o,'history'+j,'Earlier experience')+line(o,'signal'+j,'Action');return block?row('Reader '+j,block):''}).join('');
 if(n===6)html=line(o,'decision','Decision')+line(o,'reason','Because')+line(o,'promise','Promise')+line(o,'where','Where to find readers')+line(o,'next','Next action');
 return html;
}
const story=[
 '',
 'Maya can reach parents at school this week, so she chooses the question they keep asking.',
 '“Busy parents” becomes one family, one deadline and one missing shoe.',
 'Maya checks what parents bought and what still went wrong. These three book listings and comments are invented for practice.',
 'Two readers mention time. Maya decides to test a shorter routine.',
 'Four parents pick B. Three ask for a sample. That gives Maya a reason to try a chapter with them.',
 'She narrows the book to school mornings. Her next test is whether parents use the checklist.'
];
const cover='<div class="spread"><div class="book" aria-label="Illustrative book cover"><small>Maya Reed</small>Out the Door by Eight<small>School mornings</small></div><div><b>From “home organization” to a book about one moment.</b><p class="hint">It’s 7:55. The bus is coming. Where’s the other shoe?</p></div></div>';
function example(n){
 modal.classList.remove('drawer');
 const model=models;
 const body=n===7?cover+result('Maya’s book promise','<p class="big">'+v('promise',model)+'</p>')+
 row('Reader',v('reader',model))+row('Gap she spotted',v('gap',model))+row('Reader test',tally(model))+row('Decision · Narrow',v('reason',model))+row('Next move',v('next',model))+
 '<button class="sample" data-example="1">See how she got here '+arrow+'</button>':
 '<p>'+story[n]+'</p><div class="notes">'+notes(n,model)+'</div>'+(n===5?result('Results',tally(model)):'')+
 '<div class="navrow">'+(n>1?'<button class="quiet" data-example="'+(n-1)+'">Previous example</button>':'')+'<button class="sample" data-example="'+(n+1)+'">'+(n===6?'See the finished plan':'Next example')+arrow+'</button></div>';
 modal.innerHTML='<div class="top">'+cap('Maya’s example &nbsp; / &nbsp; '+(n===7?'Book plan':'Workshop '+n+' of 6'))+'<button class="x" data-close aria-label="Close example">×</button></div><div class="inner"><h2 id="dt">'+(n===7?'Out the Door by Eight':titles[n])+'</h2><p class="mini">Fictional example. Your answers stay separate.</p>'+body+'<button class="btn" data-close>Back to '+(view==='map'?'course home':view==='lesson'?'JJ’s lesson':view==='plan'?'my book plan':'my work')+'</button></div>';
 if(!modal.open)modal.showModal();modal.scrollTop=0;modal.querySelector('.x').focus({preventScroll:true});
}
const numberOfSteps=()=>all(6).filter(n=>complete(n)).length;
function rail(n){
 return '<aside class="rail">'+cap('Guide 1')+'<h3>Would a Stranger Pay for Your Book?</h3>'+routes.map((r,i)=>'<a href="#'+r+'" '+(i===n?'aria-current="step"':'')+' class="'+(i===n?'active ':'')+(i>0&&i<7&&complete(i)?'done':'')+'"><i>'+(i===0?play:i===7?book:complete(i)?check:i)+'</i>'+titles[i]+'</a>').join('')+'<progress max="6" value="'+numberOfSteps()+'" aria-label="Workshops complete"></progress><p class="mini">'+numberOfSteps()+' of 6 workshops complete</p><button class="textlink" data-syllabus>View full syllabus</button></aside>';
}
function workshop(n){
 return '<div class="workspace"><div class="flow">'+rail(n)+'<section class="work">'+
 '<div class="between">'+crumb('Workshop '+n+' of 6')+'</div><h1>'+titles[n]+'</h1><p class="why">'+steps[n][0]+'</p><div class="between subline">'+see(n)+'<span class="saving"></span></div>'+carry(n)+
 '<section class="prompt" id="prompt">'+prompt(n)+'<div id="warning" class="warn" role="alert" hidden></div><div class="navrow">'+(tab>(n===5?0:1)?'<button class="back" data-tab="'+(tab-1)+'">'+arrow+'Back</button>':back(routes[n-1],n===1?'JJ’s lesson':'Previous workshop'))+
 (area(n)||'<button class="btn" data-forward>'+(n===6?'See my book plan':titles[n+1])+arrow+'</button>')+'</div></section>'+
 '<div id="live">'+result(steps[n][1],outcome(n))+'</div>'+
 '<div class="navrow">'+link('plan','View my book plan','textlink')+(n<6?link(routes[n+1],'Skip to workshop '+(n+1),'quiet'):'')+'</div></section></div></div>';
}
function plan(){
 const count=numberOfSteps(),pending=all(6).find(i=>!complete(i)), started=all(6).some(i=>notes(i,a));
 let html='<div class="workspace summary"><div class="bar">'+back('map','Course home')+'<span class="saving"></span></div>'+cap('Guide 1 &nbsp; / &nbsp; '+count+' of 6 workshops complete')+'<h1>My book plan</h1>';
 if(count===6)html+=result('Guide 1 complete','All six workshops are in your plan. Review your decision and download a copy to keep.');
 if(!started)return html+'<p class="lead">Choose one idea, see who wants it and decide what to write. Your answers will build this page as you go.</p><div class="sheet">'+cap('Fictional example · Maya’s book')+cover+result('Maya’s promise',esc(models.promise))+'</div>'+'<div class="actions">'+link('narrow','Narrow the Idea')+see(7,'See Maya’s finished plan')+'</div></div>';
 const promise=v('promise')||esc(suggestion());
 html+=(promise?result(val('promise')?'My book promise':'Working promise · Edit in workshop 6','<p class="big">'+promise+'</p>'):'')+
 '<div class="sheet" id="record">'+
 (chosen()?row('Book idea',esc(chosen())):'')+
 (val('reader')?row('Reader',line(a,'reader')+line(a,'moment')):'')+
 (val('gap')?row('Gap to test',v('gap')):'')+
 row('Research · '+counts().books+' of 3 books compared',tally())+
 (val('decision')?row('My decision'+(pending?' · Provisional':''),line(a,'decision')+line(a,'reason')):'')+
 (val('next')?row('My next move',line(a,'next')+line(a,'where','Where')):'')+'</div>'+
 '<p class="muted">'+evidence()+'</p><div class="actions">'+(pending?link(routes[pending],'Continue workshop '+pending):'')+'<button class="btn alt" data-download>Download my plan</button><button class="textlink" data-print>Print or save PDF</button></div>'+
 '<p class="hint">Answers stay in this browser. Download a copy to keep your plan and all your research notes.</p>'+
 '<div class="sheet"><h2>My work</h2>'+all(6).map(i=>{
 const detail=notes(i,a);
 return '<div class="row"><div class="between"><h3>'+i+'. '+titles[i]+'</h3>'+link(routes[i],detail?'Edit':'Start','textlink')+'</div>'+(detail?'<details><summary>Review my notes</summary><div class="notes">'+detail+'</div></details>':'')+'</div>';
 }).join('')+'</div>'+result('Looking ahead &nbsp; / &nbsp; Guide 2',val('decision')==='Write'?'Use the questions your readers asked to outline your chapters. Guide 2 is outside this sample.':'When you’re ready to write, your readers’ questions become the starting point for your chapters. Guide 2 is outside this sample.')+'<button class="textlink" data-syllabus>View the Guide 2 outline</button></div>';
 return html;
}
function download(){
 const text=['WRITE IT. PUBLISH IT. GET PAID!','Guide 1 | My book plan','',val('promise')||suggestion(),$('#record').innerText,$('.summary > .muted').innerText,'','MY RESEARCH NOTES'];
 all(6).forEach(i=>{
 const detail=notes(i,a);
 if(detail){const tmp=document.createElement('div');tmp.innerHTML=detail.replace(/<\/(p|strong|div)>/g,'$&\n');text.push('',i+'. '+titles[i],tmp.textContent.trim().replace(/\n{3,}/g,'\n\n'))}
 });
 const el=document.createElement('a');el.href=URL.createObjectURL(new Blob([text.join('\n')],{type:'text/plain;charset=utf-8'}));el.download='My-Book-Plan.txt';document.body.append(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(el.href),30000);
}
function show(){
 if(modal.open)modal.close();
 const next=location.hash.slice(1);
 view=['map','phase-2','phase-3',...routes].includes(next)?next:'map';
 const n=routes.indexOf(view);
 $('video')?.pause();
 if(n>0&&n<7){
 if(all(6).some(i=>notes(i,a)))a.last=view;
 tab=resumePart(n);
 }
 page.innerHTML=n<0?home(view==='map'?0:view==='phase-2'?1:2):n===0?lesson():n===7?plan():workshop(n);
 if(view==='lesson'){
 const video=$('video');monitor(video);attachLesson(video);
 video.addEventListener('ended',()=>{const link=$('.lesson .btn');if(link){link.focus({preventScroll:true});link.scrollIntoView({block:'nearest'})}});
 }
 document.title=(titles[n]||'Course home')+' | JJ Smith';
 save();window.scrollTo(0,0);page.focus({preventScroll:true});
}
function update(){
 const n=routes.indexOf(view);save();
 if(n<=0||n>=7)return;
 $('#warning').hidden=true;
 $('#live').innerHTML=result(steps[n][1],outcome(n));
 $('.rail').outerHTML=rail(n);
 if(n===5&&!tab){
 const existing=$('.prompt details')||$('.prompt p.hint:not(.readers)');
 if(existing&&has(['A','B'])!==!!$('.prompt details'))existing.outerHTML=scriptBox();
 else if($('.script'))$('.script').textContent=interview();
 }
}
function goPart(n,target){
 tab=target;a['part'+n]=String(tab);save();page.innerHTML=workshop(n);save();
 const promptEl=$('#prompt');promptEl.tabIndex=-1;promptEl.focus({preventScroll:true});if(promptEl.getBoundingClientRect().top<80||window.innerWidth<=760)window.scrollTo(0,0);
}
function validate(n){
 const missing=needed(n).find(k=>!val(k));
 let message=missing?'Add the missing answer to keep going. The syllabus lets you jump ahead and return later.':'';
 if(n===1&&tab===4&&(!complete(1)||!val('pick')))message=three.every(i=>has(['idea'+i,'buyer'+i]))?'Choose the idea you want to test.':'Add each idea and reader before choosing one.';
 if(n===5&&!tab&&val('A')&&val('A').toLowerCase()===val('B').toLowerCase())message='Give the reader two different descriptions to compare.';
 if(n===1&&tab<4&&val('idea'+tab)&&three.some(j=>j!==tab&&val('idea'+j).toLowerCase()===val('idea'+tab).toLowerCase()))message='Try a different idea or angle so you have a real choice.';
 if(n===3&&val('b'+tab)&&three.some(j=>j!==tab&&val('b'+j).toLowerCase()===val('b'+tab).toLowerCase()))message='You already entered that title. Compare another book.';
 if(!message)return true;
 $('#warning').hidden=false;$('#warning').textContent=message;
 const el=missing?document.getElementById(missing)||$('.option input'):null;
 el?.focus();$('#warning').scrollIntoView({block:'nearest'});return false;
}
const lessons=['','Choose one idea and a likely buyer','Describe a reader’s real situation','Build a comparison of three titles','Identify one gap to test','Compare five reader responses','Make a decision and plan your next move'];
const phasePath=i=>i?'phase-'+(i+1):'map';
const statusFor=i=>i===0?(a.watched?'Watched':'3:25'):i===7?'Review':complete(i)?'Complete':notes(i,a)?'In progress':'';
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const crumb=(label)=>'<div class="crumb"><a href="#map">Write It.</a><span>›</span><a href="#lesson">Guide 1</a><span>›</span><b>'+label+'</b></div>';
function contents(){
 const current=routes.indexOf(view);
 $('video')?.pause();
 const lines=routes.map((r,i)=>'<a class="sylline '+(current===i?'here':'')+'" '+(i===current?'aria-current="page"':'')+' href="#'+r+'"><i>'+(i===0?play:i===7?book:complete(i)?check:i)+'</i><span>'+titles[i]+(i>0&&i<7?'<small>'+lessons[i]+'</small>':'')+'</span><em>'+(current===i?'You’re here':statusFor(i))+'</em></a>').join('');
 const outline=phases.map((p,i)=>{
  const guides=[0,1].map(j=>{
   const num=2*i+j+1;
   if(num===1)return '<div class="syltitle">Guide 1 &nbsp; · &nbsp; '+p[3]+'</div>'+lines;
   return '<details class="future"><summary>Guide '+num+' &nbsp; · &nbsp; '+p[3+2*j]+'</summary><p>'+p[4+2*j]+'</p><span>Overview only in this sample</span></details>';
  }).join('');
  return '<section class="unit"><a href="#'+phasePath(i)+'" class="unitlink"><span>Phase '+(i+1)+' &nbsp; / &nbsp; '+p[0]+'</span>Introduction '+arrow+'</a>'+guides+'</section>';
 }).join('');
 modal.classList.add('drawer');
 modal.innerHTML='<div class="top"><h2 id="dt">Syllabus</h2><button class="x" data-close aria-label="Close syllabus">×</button></div><div class="sylbody"><div class="sylintro"><b>Write It. Publish It. Get Paid!</b><p>3 phases &nbsp; · &nbsp; 6 guides &nbsp; · &nbsp; Flexible 90-day plan</p><p>Guide 1 includes one video lesson, six workshops and your book plan. The other guides are outlines.</p></div>'+outline+'</div>';
 modal.showModal();modal.scrollTop=0;modal.querySelector('.x').focus({preventScroll:true});
 if(current>=4||view.startsWith('phase-'))modal.querySelector(current>=4?'.here':'a[href="#'+view+'"]')?.scrollIntoView({block:'center'});
}
function chapterLinks(){
 return '<div class="chapters">'+[[0,'Welcome'],[69.55,'Three phases'],[120.78,'Why strangers buy']].map(([s,t])=>'<button data-seek="'+s+'"><span>'+clock(s)+'</span>'+t+'</button>').join('')+'</div>';
}
function monitor(video){
 const pos=Number(a.position)||0;
 const seek=(t,playNow)=>{
  video.currentTime=t;
  if(playNow)video.play().catch(()=>{});
 };
 let queued=null;
 video.addEventListener('loadedmetadata',()=>{
  if(queued!==null)seek(queued,true);
  else if(pos>4&&pos<200)seek(pos,false);
  else if(startWatching)video.play().catch(()=>{});
  startWatching=false;
 });
 document.querySelectorAll('[data-seek]').forEach(el=>el.onclick=()=>{if(video.readyState)seek(+el.dataset.seek,true);else queued=+el.dataset.seek});
 const remember=()=>{
   if(!video.isConnected||!Number.isFinite(video.currentTime)||video.currentTime===0)return;
   a.position=video.ended?0:Math.floor(video.currentTime);if(video.ended)a.watched=true;save();
 };
 video.addEventListener('pause',remember);
 video.addEventListener('ended',remember);
 video.addEventListener('timeupdate',()=>{if(Math.abs((a.position||0)-video.currentTime)>4)remember()});
}
let startWatching=false;
document.addEventListener('click',e=>{
 if(e.target.closest('[data-syllabus]')){contents();if(e.target.closest('.summary')){const next=modal.querySelector('details.future');next.open=true;next.scrollIntoView({block:'center'});}return}
 if(e.target.closest('.watch'))startWatching=true;
 if(e.target.closest('dialog a[href]'))modal.close();
});
modal.addEventListener('close',()=>modal.classList.remove('drawer'));


document.addEventListener('input',e=>{
 const k=e.target.dataset.input;if(!k)return;
 a[k]=e.target.value;a.last=view;
 if(k.match(/^(idea|buyer)[123]$/)&&!val(k)&&a.pick===k.slice(-1))delete a.pick;
 update();
});

document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset,n=routes.indexOf(view);
 if('example'in d)return example(+d.example);
 if('close'in d){modal.close();return}
 if('tab'in d){if(b.matches('.btn')&&!validate(n))return;goPart(n,+d.tab);return}
 if('forward'in d){
 if(!validate(n))return;
 if(!complete(n)){
 const j=partIds(n).find(i=>!has(needed(n,i)));
 if(j!==undefined){goPart(n,j);toast('One more part to finish this workshop.');return}
 }
 location.hash=routes[n+1];toast(persistent?'Workshop '+n+' added to your plan.':'Download your plan before closing.');return;
 }
 if('draft'in d){
 const el=document.getElementById(d.draft);
 if(el.value.trim()&&!confirm('Replace this answer with the draft from your earlier steps?'))return;
 el.value=suggestion();a[d.draft]=el.value;update();el.focus();
 }
 if('copy'in d){try{await navigator.clipboard.writeText(interview());b.textContent='Copied'}catch{b.textContent='Select the questions above to copy them.'}}
 if('print'in d){const closed=[...document.querySelectorAll('.summary details:not([open])')];closed.forEach(t=>t.open=true);window.addEventListener('afterprint',()=>closed.forEach(t=>t.open=false),{once:true});window.print()}
 if('download'in d)download();
});
window.addEventListener('hashchange',show);
show();
