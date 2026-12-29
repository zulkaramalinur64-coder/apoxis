// node render.js            -> build/tips.mp4
// node render.js --range 37 39 -> перерисовать кусок и пересобрать
// node render.js 12.5 30    -> кадры-превью build/p_*.jpg
const {chromium}=require('playwright'),fs=require('fs'),{spawn,execFileSync}=require('child_process'),path=require('path');
process.chdir(__dirname);const tl=JSON.parse(fs.readFileSync('build/timeline.json'));const N=Math.round(tl.total*tl.fps);
async function page(){const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+path.resolve('index.html'));await p.evaluate(t=>init(t),tl);
 return{b,get:(i,q=.93)=>p.evaluate(([i,q])=>{frame(i);return document.getElementById('c').toDataURL('image/jpeg',q).slice(23)},[i,q]).then(s=>Buffer.from(s,'base64'))}}
(async()=>{const rg=process.argv[2]==='--range',a=rg?[]:process.argv.slice(2).map(Number),K=4;const A=rg?Math.floor(process.argv[3]*tl.fps):0,B=rg?Math.min(N,Math.ceil(process.argv[4]*tl.fps)):N;
 if(a.length){await Promise.all([...Array(K)].map(async(_,k)=>{const p=await page();for(let j=k;j<a.length;j+=K)fs.writeFileSync(`build/p_${String(j).padStart(2,'0')}.jpg`,await p.get(Math.round(a[j]*tl.fps)));await p.b.close()}));return}
 // чередуем кадры между процессами, чтобы нагрузка была ровной
 if(!rg){fs.rmSync('build/fr',{recursive:true,force:true});fs.mkdirSync('build/fr')}
 await Promise.all([...Array(K)].map(async(_,k)=>{const p=await page();for(let i=A+k;i<B;i+=K)fs.writeFileSync(`build/fr/${String(i).padStart(5,'0')}.jpg`,await p.get(i));await p.b.close()}));
 // мастер 4K и версия 1080p, сжатая из 4K: мелочи остаются резкими
 const enc=(vf,crf,rate,out)=>new Promise((ok,no)=>spawn('ffmpeg',['-v','error','-y','-framerate',''+tl.fps,'-i','build/fr/%05d.jpg','-i','build/audio.wav','-vf',vf,'-c:v','libx264','-preset','veryfast','-crf',''+crf,'-maxrate',rate+'M','-bufsize',rate*2+'M','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',out],{stdio:'inherit'}).on('close',c=>c?no(c):ok()));
 await Promise.all([enc('scale=1080:1920:flags=lanczos',19,16,'build/tips.mp4'),enc('format=yuv420p',24,34,'build/tips4k.mp4')]);console.log('ok',N)})();
