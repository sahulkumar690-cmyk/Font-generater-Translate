const express=require('express');
const rateLimit=require('express-rate-limit');
const path=require('path');
const {franc}=require('franc-min');
const app=express(),PORT=process.env.PORT||3000,MAX=5000;
app.use(express.json({limit:'32kb'}));
app.use('/api/',rateLimit({windowMs:60000,limit:40,standardHeaders:true,legacyHeaders:false}));
app.use(express.static(path.join(__dirname,'public')));
const MAP={afr:'af',alb:'sq',amh:'am',ara:'ar',hye:'hy',aze:'az',eus:'eu',bel:'be',ben:'bn',bos:'bs',bul:'bg',mya:'my',cat:'ca',zho:'zh-CN',hrv:'hr',ces:'cs',dan:'da',nld:'nl',eng:'en',est:'et',fin:'fi',fra:'fr',glg:'gl',kat:'ka',deu:'de',ell:'el',guj:'gu',hat:'ht',heb:'he',hin:'hi',hun:'hu',isl:'is',ind:'id',gle:'ga',ita:'it',jpn:'ja',jav:'jv',kan:'kn',kaz:'kk',khm:'km',kor:'ko',kur:'ku',lao:'lo',lav:'lv',lit:'lt',mkd:'mk',msa:'ms',mal:'ml',mlt:'mt',mar:'mr',mon:'mn',nep:'ne',nor:'no',fas:'fa',pol:'pl',por:'pt',pan:'pa',ron:'ro',rus:'ru',srp:'sr',sin:'si',slk:'sk',slv:'sl',som:'so',spa:'es',sun:'su',swa:'sw',swe:'sv',tam:'ta',tel:'te',tha:'th',tur:'tr',ukr:'uk',urd:'ur',uzb:'uz',vie:'vi',cym:'cy',yid:'yi',yor:'yo',zul:'zu',ori:'or',snd:'sd',pus:'ps',nya:'ny',hau:'ha',ibo:'ig',mri:'mi',smo:'sm',tgk:'tg',xho:'xh'};
const SUPPORTED=new Set('af sq am ar hy az eu be bn bs bg my ca zh-CN zh-TW hr cs da nl en et tl fi fr gl ka de el gu ht ha he hi hu is ig id ga it ja jv kn kk km ko ku ky lo la lv lt lb mk mg ms ml mt mi mr mn ne no ny or ps fa pl pt pa ro ru sm sr st sn sd si sk sl so es su sw sv tg ta te th tr uk ur uz vi cy xh yi yo zu'.split(' '));
function validate(t){if(typeof t!=='string'||!t.trim())throw Error('Please enter text to translate.');if(t.length>MAX)throw Error('Maximum 5,000 characters allowed.');}
function detect(t){const c=franc(t,{minLength:3}),v=MAP[c];if(!v||!SUPPORTED.has(v))throw Error('Could not reliably detect this language. Please select the source language manually.');return v;}
function chunks(t,n=450){const a=[];while(t.length>n){let i=t.lastIndexOf(' ',n);if(i<n*.55)i=n;a.push(t.slice(0,i));t=t.slice(i).trimStart();}if(t)a.push(t);return a;}
async function translate(t,s,d){const out=[];for(const part of chunks(t)){const u=new URL('https://api.mymemory.translated.net/get');u.searchParams.set('q',part);u.searchParams.set('langpair',s+'|'+d);const r=await fetch(u,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error('Translation provider returned HTTP '+r.status+'.');const j=await r.json();if(j.responseStatus!==200)throw Error(j.responseDetails||'This language pair is unavailable.');out.push(j.responseData?.translatedText||'');}return out.join(' ');}
app.get('/api/health',(_q,r)=>r.json({ok:true,service:'KRIZZ QuickTools API',maxCharacters:MAX}));
app.post('/api/detect',(q,r)=>{try{validate(q.body?.text);r.json({language:detect(q.body.text)});}catch(e){r.status(400).json({error:e.message});}});
app.post('/api/translate',async(q,r)=>{try{const {text,source,target}=q.body||{};validate(text);if(!SUPPORTED.has(target))return r.status(400).json({error:'Please choose a supported target language.'});const s=source==='auto'?detect(text):source;if(!SUPPORTED.has(s))return r.status(400).json({error:'Please choose a supported source language.'});if(s===target)return r.status(400).json({error:'Source and target languages must be different.'});r.json({translatedText:await translate(text,s,target),detectedSource:s,target});}catch(e){r.status(e.name==='TimeoutError'?504:502).json({error:e.message||'Translation failed.'});}});
app.get('*',(_q,r)=>r.sendFile(path.join(__dirname,'public','index.html')));
app.listen(PORT,()=>console.log(`KRIZZ QuickTools running at http://localhost:${PORT}`));
