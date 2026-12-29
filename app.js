
const D=DATA;
const ID='https://www.zenryoren.jp/wp/wp-content/uploads/2025/09/%E3%82%A4%E3%83%B3%E3%83%89%E3%83%8D%E3%82%B7%E3%82%A2%E8%AA%9E%E3%83%86%E3%82%AD%E3%82%B9%E3%83%88%E7%BF%BB%E8%A8%B3.pdf';
const CH=['Glosarium Hotel','Resepsionis','Perencanaan dan Promosi','Pelayanan Tamu','Layanan Restoran','Keamanan dan Kebersihan'];
// chapter|title|English PDF pages|Indonesian page
const L=`1|Manajemen reservasi|5-8|6
1|Pertanyaan, data tamu, pembatalan|9-10|7
1|Check-in: penampilan dan cek reservasi|11-13|11
1|Kunci kamar dan penjelasan fasilitas|14-14|12
1|Pelayanan dalam hotel dan telepon|15-19|13
1|Check-out dan pembayaran|20-21|16
2|Tugas perencanaan|23-25|20
2|Istilah: OCC, ADR, RevPAR|26-29|21
2|Promosi dan website|30-33|23
2|Media sosial (SNS)|34-35|25
3|Salam|37-40|28
3|Sikap dasar dan ojigi|41-43|30
3|Keigo|44-44|32
3|Cara melayani tamu|45-48|33
3|Telepon dan keluhan|49-50|34
4|Gerakan dasar dan penampilan|52-54|37
4|Penyajian makanan dan minuman|55-57|39
4|Washoku dan Youshoku|58-61|40
4|Alergi makanan|62-62|42
4|Kebersihan restoran|63-64|42
4|Istilah restoran|65-66|44
5|Risiko di penginapan|68-70|47
5|Keselamatan tamu|71-72|48
5|Kebersihan dan fasilitas|73-74|49
5|Lingkungan|75-76|51`.split('\n').map((s,i)=>{let[c,t,p,q]=s.split('|');return{i,c:+c,t,p:p.split('-').map(Number),q}});
// Scenario questions: question|correct|wrong|wrong|chapter
const S=`Tamu asing (bukan WN Jepang) check-in. Apa yang wajib dilakukan?|Menyalin dan menyimpan paspor|Meminta tip|Meminta kartu keluarga|1
Menerima pesanan room service lewat telepon?|Ulangi isi pesanan|Langsung tutup telepon|Minta tamu mengirim email|1
Rumus RevPAR?|OCC x ADR|ADR / OCC|Total kamar x OCC|2
100 kamar, 70 terisi. Tingkat huniannya?|70%|30%|170%|2
Sudut eshaku?|15 derajat|30 derajat|45 derajat|3
Ojigi saat meminta maaf?|Saikeirei|Eshaku|Anggukan kepala|3
Posisi saat mengantar tamu?|2-3 langkah di depan kiri tamu|Di belakang tamu|Sejajar di kanan tamu|3
Ada keluhan. Setelah minta maaf dan cek penyebab?|Lapor ke atasan|Selesaikan sendiri|Diamkan|3
Hidangan Barat disajikan dari sisi?|Makanan kiri, minuman kanan|Makanan kanan, minuman kiri|Keduanya dari depan|4
Susunan ichiju sansai?|Nasi, sup, 3 lauk|Nasi, 3 sup, 1 lauk|1 nasi, 3 minuman|4
Saat gempa, lift?|Jangan digunakan sama sekali|Dipakai untuk lansia saja|Dipakai jika kosong|5
Nomor pemadam kebakaran dan ambulans di Jepang?|119|110|117|5`.split('\n').map(s=>s.split('|'));
// likely source errors (originals kept)
const FIX={'昼食':'Kemungkinan salah cetak: dibaca ちゅうしょく (makan siang).','外注':'がいちゅう "hama" seharusnya ditulis 害虫; 外注 berarti alih daya.','盲導犬':'Bacaan yang benar: もうどうけん.','レイトチェックイン':'Definisi sumber terbalik: late check-in berarti datang LEBIH LAMBAT dari jadwal.'};
const W=D.w.map((w,i)=>({i,c:w[0],j:w[1],r:w[2],id:w[3],def:w[4]||'',src:w[5]}));
const K={};W.forEach(w=>{if(w.c)for(const c of w.j.match(/[一-龯]/g)||[])(K[c]=K[c]||{c,ch:w.c,w:[]}).w.push(w)});
const day=(n=0)=>{let d=new Date(Date.now()+n*864e5);return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
let st={set:null,done:{},w:{},fav:{},bm:{},ex:[],days:{},notes:'',theme:''},saved=true;
try{Object.assign(st,JSON.parse(localStorage.ssw||'{}'))}catch(e){saved=false}
const save=()=>{try{localStorage.ssw=JSON.stringify(st)}catch(e){saved=false}};
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';');
const shuf=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
let A=[],view='Home',arg,mode='Normal';
const B=(t,f,c='')=>`<button class="${c}" onclick="A[${A.push(f)-1}]()">${t}</button>`;
const card=h=>`<div class="k">${h}</div>`;
const go=(v,a)=>{view=v;arg=a;draw();scrollTo(0,0)};
const log=m=>{st.days[day()]=(st.days[day()]||0)+m;save()};
const say=t=>{if(window.speechSynthesis){let u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';speechSynthesis.cancel();speechSynthesis.speak(u)}};
const rec=w=>st.w[w.i]||{b:0,n:0,x:0};
const status=w=>{let r=rec(w);return!r.n?'Baru':r.x>1&&r.b<3?'Sulit':r.b>=5?'Dikuasai':r.b>=3?'Hampir':'Belajar'};
const mark=(w,ok)=>{let r=rec(w);r.n++;if(ok)r.b=Math.min(5,r.b+1);else{r.b=1;r.x++}r.d=day([0,1,3,7,14,30][r.b]);st.w[w.i]=r;log(.25)};
const due=()=>W.filter(w=>st.w[w.i]&&st.w[w.i].d<=day()).sort((a,b)=>rec(b).x-rec(a).x);
const words=l=>{let a=W.filter(w=>w.c==l.c),s=L.filter(x=>x.c==l.c),n=Math.ceil(a.length/s.length),k=s.indexOf(l);return a.slice(k*n,(k+1)*n)};
const next=()=>L.find(l=>!st.done[l.i]);
const streak=()=>{let n=0,i=st.days[day()]?0:-1;while(st.days[day(i-n)])n++;return n};
const bar=(a,b)=>`<progress value="${a}" max="${b||1}"></progress><small>${a} / ${b}</small>`;

function plan(){let s=st.set,l=next(),m=mode=='Ringan'?Math.min(20,s.min):s.min,
nw=l?words(l).filter(w=>!st.w[w.i]).slice(0,mode=='Ringan'?5:Math.round(m/(s.lvl=='Pemula'?6:4))):[],
rv=due().slice(0,mode=='Ringan'?8:mode=='Kejar'?25:15);return{l,m,nw,rv}}
const V={};
V.Home=()=>{if(!st.set)return V.Atur();let p=plan(),l=p.l,wk=Object.keys(st.days).filter(d=>d>day(-7)).length,n=Object.keys(st.done).length,
kj=[...new Set(p.nw.flatMap(w=>w.j.match(/[一-龯]/g)||[]))].slice(0,5),last=L[st.last];
return card(`<h2>Okaeri, selamat datang</h2><small>${st.set.lvl} · Minggu ${Math.floor((Date.now()-st.set.start)/6048e5)+1} · Hari belajar ke-${Object.keys(st.days).length+(st.days[day()]?0:1)} · Streak ${streak()} hari</small><p>${last?'Terakhir selesai: '+last.t+'. ':''}Tidak perlu sempurna, lanjutkan saja dari tempat terakhir.</p>`+['Normal','Ringan','Kejar'].map(x=>B(x=='Kejar'?'Catch-up':x,()=>{mode=x;draw()},mode==x?'p':'')).join(' '))+
card(`<h3>Hari ini (sekitar ${p.m} menit)</h3><ol><li>Ulang ${p.rv.length} kotoba</li><li>Pelajari ${p.nw.length} kotoba baru</li>${kj.length?`<li>Kanji: ${kj.join(' ')}</li>`:''}${l&&mode!='Ringan'?`<li>Bab ${l.c}: ${l.t}${mode=='Kejar'?' (lalu satu pelajaran lagi jika masih kuat)':''}</li><li>Kuis pelajaran</li>`:''}</ol>`+
B('CONTINUE LEARNING',()=>{if(p.rv.length)go('Kartu',{a:p.rv,then:()=>l?go('Pelajaran',l.i):go('Ujian')});else l?go('Pelajaran',l.i):go('Ujian')},'p')+' '+(p.nw.length?B('Kartu kata baru',()=>go('Kartu',{a:p.nw})):''))+
card(`Minggu ini: hari belajar${bar(Math.min(wk,st.set.dpw),st.set.dpw)}<br>Materi${bar(n,L.length)}<br>Target harian (menit)${bar(Math.min(p.m,Math.round(st.days[day()]||0)),p.m)}<br><small>Kotoba dipelajari: ${Object.keys(st.w).length} · Kanji dilatih: ${Object.values(K).filter(k=>k.w.some(w=>st.w[w.i])).length}</small>`)};
V.Rencana=()=>{if(!st.set)return V.Atur();let s=st.set,r=L.filter(l=>!st.done[l.i]),weeks=Math.ceil(r.length/s.dpw),end=day(weeks*7),h=card(`<h3>Rencana mingguan</h3>Perkiraan selesai materi: <b>${end}</b>${s.goal?`<br>Target Anda: ${s.goal}${end>s.goal?' (tambah hari belajar atau pakai Catch-up)':' (masih sesuai)'}`:''}<br><small>Hari yang terlewat tidak menumpuk; jadwal otomatis bergeser.</small>`);
for(let i=0;i<Math.min(weeks,8);i++)h+=card(`<b>${i?'Minggu +'+i:'Minggu ini'}</b><ul>${r.slice(i*s.dpw,(i+1)*s.dpw).map(l=>`<li>Bab ${l.c}: ${l.t}</li>`).join('')}<li>Ulasan kata dan kanji</li><li>Ujian mingguan</li></ul>`);return h};
V.Buku=()=>card(`<a href="${ID}" target="_blank" rel="noopener">Buku teks resmi bahasa Indonesia (PDF)</a>`)+[1,2,3,4,5].map(c=>card(`<h3>Bab ${c}: ${CH[c]}</h3>`+L.filter(l=>l.c==c).map(l=>B((st.done[l.i]?'[selesai] ':'')+(st.bm[l.i]?'[bookmark] ':'')+l.t,()=>go('Pelajaran',l.i),'o')).join(''))).join('');
V.Pelajaran=()=>{let l=L[arg],ws=words(l),pg='';for(let i=l.p[0];i<=l.p[1];i++)pg+=`<p><img loading="lazy" src="${D.p[i]}" alt="Halaman ${i}"><small>Perhotelan 1 (English 2024), hlm. ${i}</small></p>`;
return card(`<small>Bab ${l.c}: ${CH[l.c]}</small><h2>${l.t}</h2><p><b>Tujuan:</b> memahami ${l.t.toLowerCase()} dan mengenali ${ws.length} kotoba bab ini.</p><a href="${ID}#page=${l.q}" target="_blank" rel="noopener">Penjelasan Indonesia, hlm. ${l.q}</a>`)+card('<h3>1. Materi asli (Jepang + Inggris)</h3>'+pg)+
card('<h3>2. Kotoba</h3><small>Dibagi berurutan dari daftar bab.</small><br>'+ws.map(w=>`${esc(w.j)} <small>${esc(w.r)}: ${esc(w.id)}</small>`).join('<br>')+'<br>'+B('Latih dengan kartu',()=>go('Kartu',{a:ws})))+
card(`<h3>3. Cek dan ringkasan</h3><small>Tulis ringkasan dengan kata-kata sendiri.</small><textarea oninput="st.sum=st.sum||{};st.sum[${l.i}]=this.value;save()">${esc((st.sum||{})[l.i]||'')}</textarea>`+B('Kuis',()=>start(ws,l.t,l.i),'p')+' '+B('Tandai selesai',()=>{st.done[l.i]=day();st.last=l.i;log(15);go('Home')})+' '+B('Bookmark',()=>{st.bm[l.i]=!st.bm[l.i];save();draw()}))+
(l.i?B('Sebelumnya',()=>go('Pelajaran',l.i-1)):'')+' '+(L[l.i+1]?B('Berikutnya',()=>go('Pelajaran',l.i+1)):'')};
let q='',cat=-1;
V.Kotoba=()=>{setTimeout(list);return card(`<input id="q" placeholder="Cari kata atau arti" value="${esc(q)}" oninput="q=this.value;list()"><select onchange="cat=this.value;list()"><option value="-1">Semua</option>${CH.map((c,i)=>`<option value="${i}" ${cat==i?'selected':''}>${i?'Bab '+i+': ':''}${c}</option>`).join('')}<option value="f" ${cat=='f'?'selected':''}>Favorit</option><option value="s" ${cat=='s'?'selected':''}>Sulit</option></select><br>`+B('Ulasan jatuh tempo ('+due().length+')',()=>go('Kartu',{a:due()}),'p'))+'<div id="ls"></div>'};
function list(){let a=W.filter(w=>(cat==-1||(cat=='f'?st.fav[w.i]:cat=='s'?status(w)=='Sulit':w.c==cat))&&(w.j+w.r+w.id).toLowerCase().includes(q.toLowerCase()));
$('#ls').innerHTML=a.slice(0,60).map(w=>card(`<b>${esc(w.j)}</b> <small>${esc(w.r)}</small><br>${esc(w.id)}${w.def?'<br><small>'+esc(w.def)+'</small>':''}${FIX[w.j]?'<br><small>Catatan tambahan: '+FIX[w.j]+'</small>':''}<br><small>${w.src} · ${status(w)}</small><br>`+B('Dengar',()=>say(w.r||w.j))+' '+B(st.fav[w.i]?'Hapus favorit':'Favorit',()=>{st.fav[w.i]=!st.fav[w.i];save();list()})+` <select onchange="setS(${w.i},this.value)"><option>Ubah status</option><option value="0">Baru</option><option value="1">Belajar</option><option value="d">Sulit</option><option value="3">Hampir</option><option value="5">Dikuasai</option></select>`)).join('')+`<small>${a.length} entri, tampil maks. 60</small>`}
function setS(i,v){if(v=='0')delete st.w[i];else st.w[i]={n:1,b:v=='d'?1:+v,x:v=='d'?2:0,d:day(v=='5'?30:v=='3'?7:0)};save();list()}
V.Kartu=()=>{let o=arg;o.k=o.k||0;let w=o.a[o.k];if(!w)return card('<h3>Selesai untuk sesi ini</h3>'+B('Lanjut',o.then||(()=>go('Home')),'p'));
return card(`<small>${o.k+1} / ${o.a.length}</small><div class="big">${esc(w.j)}</div>`+(o.f?`<p style="text-align:center">${esc(w.r)}<br><b>${esc(w.id)}</b></p>`+B('Lupa',()=>{mark(w,0);o.k++;o.f=0;draw()})+' '+B('Ingat',()=>{mark(w,1);o.k++;o.f=0;draw()},'p'):B('Balik kartu',()=>{o.f=1;draw()},'p'))+' '+B('Dengar',()=>say(w.r||w.j)))};
V.Kanji=()=>{if(arg){let k=K[arg];setTimeout(()=>pad(k.c));return card(`<div class="big">${k.c}</div><h3>Kata dari materi Anda</h3>${k.w.map(w=>`${esc(w.j)} <small>${esc(w.r)}: ${esc(w.id)}</small>`).join('<br>')}<br>`+B('Latih kartu',()=>go('Kartu',{a:k.w})))+card('<h3>Latihan menulis</h3><canvas width="260" height="260"></canvas>'+B('Bersihkan',()=>pad(k.c))+' '+B('Kembali',()=>go('Kanji')))}
return [1,2,3,4,5].map(c=>{let a=Object.values(K).filter(k=>k.ch==c);return card(`<h3>Bab ${c}: ${CH[c]} (${a.length})</h3>`+a.map(k=>B(k.c,()=>go('Kanji',k.c),k.w.some(w=>rec(w).b>=3)?'p':'')).join(' ')+'<br>'+B('Kuis bacaan',()=>start(a.flatMap(k=>k.w),'Kanji bab '+c,null,'r'))+' '+B('Kuis arti',()=>start(a.flatMap(k=>k.w),'Kanji bab '+c)))}).join('')};
function pad(c){let e=$('canvas'),x=e.getContext('2d'),on;x.clearRect(0,0,260,260);x.font='200px serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#8884';x.fillText(c,130,140);x.strokeStyle=getComputedStyle(document.body).color;x.lineWidth=7;x.lineCap='round';
e.onpointerdown=v=>{on=1;x.beginPath();x.moveTo(v.offsetX,v.offsetY)};e.onpointermove=v=>{if(on){x.lineTo(v.offsetX,v.offsetY);x.stroke()}};e.onpointerup=e.onpointerleave=()=>on=0}
function start(pool,name,les,type){pool=[...new Set(pool)];let qs=shuf(pool).slice(0,10).map(w=>{let t=type||['m','v','r','a'][Math.random()*4|0];if(t=='r'&&(!w.r||w.r==w.j))t='m';let f=t=='r'?x=>x.r:t=='v'?x=>x.j:x=>x.id;
return{w,say:t=='a'?w.r||w.j:'',q:t=='v'?w.id:t=='a'?'Dengarkan lalu pilih artinya':w.j,h:{m:'Pilih arti',v:'Pilih kata Jepang',r:'Pilih bacaan',a:'Listening'}[t],c:f(w),o:shuf([...new Set([f(w),...shuf(W.filter(x=>x.c==w.c&&f(x)&&f(x)!=f(w))).slice(0,3).map(f)])])}});go('Soal',{qs,k:0,bad:[],name,les})}
const hotel=c=>{let a=shuf(S.filter(s=>!c||s[4]==c)).map(s=>({q:s[0],h:'Skenario hotel',c:s[1],o:shuf(s.slice(1,4)),ch:s[4]}));go('Soal',{qs:a,k:0,bad:[],name:'Skenario SSW'})};
V.Soal=()=>{let e=arg,x=e.qs[e.k];if(!x){if(!e.saved){e.saved=1;st.ex.push({d:day(),n:e.name,s:Math.round(100*(1-e.bad.length/e.qs.length))});log(5)}return card(`<h2>Skor ${st.ex.at(-1).s}</h2>${e.qs.length-e.bad.length} benar, ${e.bad.length} salah`+e.bad.map(b=>`<p>${esc(b.q)}<br><small>Jawaban: ${esc(b.c)}${b.w?` (${b.w.src}, Bab ${b.w.c}: pelajari lagi)`:` (ulang Bab ${b.ch})`}</small></p>`).join('')+'<br>'+B('Selesai',()=>go('Home'),'p'))}
return card(`<small>${x.h} · ${e.k+1}/${e.qs.length}</small><div class="big" style="font-size:1.4rem">${esc(x.q)}</div>${x.say?B('Putar suara',()=>say(x.say)):''}`+x.o.map(o=>B(esc(o),()=>{if(x.done)return;x.done=o;if(x.w)mark(x.w,o==x.c);if(o!=x.c)e.bad.push(x);draw()},'o'+(x.done&&o==x.c?' p':''))).join('')+(x.done?`<p>${x.done==x.c?'Benar.':'Belum tepat. Jawaban: '+esc(x.c)}</p>`+B('Berikutnya',()=>{e.k++;draw()}):''))};
V.Ujian=()=>card('<h3>Pusat ujian</h3>'+[1,2,3,4,5].map(c=>B('Bab '+c+': kotoba dan kanji',()=>start(W.filter(w=>w.c==c),'Bab '+c),'o')+B('Bab '+c+': skenario hotel',()=>hotel(c),'o')).join('')+B('Ujian mingguan (materi selesai)',()=>{let a=L.filter(l=>st.done[l.i]).flatMap(words);start(a.length?a:words(L[0]),'Mingguan')},'o p')+B('Simulasi skenario SSW (12 soal)',()=>hotel(),'o')+B('Glosarium hotel',()=>start(W.filter(w=>!w.c),'Glosarium',null,'m'),'o')+'<small>Soal latihan buatan dari materi, bukan soal resmi.</small>');
V.Grammar=()=>card('<h3>Grammar</h3><p>PDF Anda berisi kotoba, kanji, glosarium dan buku teks bidang; tidak ada bab tata bahasa khusus. Satu-satunya materi bahasa adalah keigo (sonkeigo, kenjougo, teineigo).</p>'+B('Buka pelajaran Keigo',()=>go('Pelajaran',12),'p'));
V.Progres=()=>{let g=(a,max)=>`<svg viewBox="0 0 280 80" width="100%">${a.map((v,i)=>`<rect x="${i*20+2}" width="16" y="${80-v/max*78}" height="${v/max*78}" fill="var(--a)"/>`).join('')}</svg>`,m=[...Array(14)].map((_,i)=>st.days[day(i-13)]||0),
r=[1,2,3,4,5].map(c=>{let a=W.filter(w=>w.c==c),s=a.filter(w=>st.w[w.i]);return{c,p:Math.round(100*s.filter(w=>rec(w).b>=3).length/a.length),acc:s.length?s.reduce((t,w)=>t+rec(w).b/5,0)/s.length:null}}),t=r.filter(x=>x.acc!=null).sort((a,b)=>b.acc-a.acc);
return card(`Hari belajar: ${Object.keys(st.days).length} · Jam (perkiraan): ${(Object.values(st.days).reduce((a,b)=>a+b,0)/60).toFixed(1)} · Pelajaran: ${Object.keys(st.done).length}/${L.length}`+(t.length?`<br>Terkuat: Bab ${t[0].c} · Perlu latihan: Bab ${t.at(-1).c}`:''))+card('<h3>Menit, 14 hari</h3>'+g(m,Math.max(30,...m)))+card('<h3>Nilai ujian</h3>'+g(st.ex.slice(-14).map(x=>x.s),100)+st.ex.slice(-5).reverse().map(x=>`<br><small>${x.d} · ${esc(x.n)} · ${x.s}</small>`).join(''))+card('<h3>Penguasaan kotoba</h3>'+r.map(x=>`Bab ${x.c} (${x.p}%)<progress value="${x.p}" max="100"></progress>`).join(''))};
V.Catatan=()=>card(`<h3>Catatan, pertanyaan, contoh kalimat</h3><textarea style="min-height:260px" oninput="st.notes=this.value;save()">${esc(st.notes)}</textarea>`)+card('<h3>Bookmark</h3>'+L.filter(l=>st.bm[l.i]).map(l=>B(l.t,()=>go('Pelajaran',l.i),'o')).join(''));
V.Atur=()=>{let s=st.set||{lvl:'Pemula',hard:'Kanji',dpw:5,min:45,int:'Seimbang',goal:''},sel=(id,a,v)=>`<select id="${id}">${a.map(x=>`<option ${x==v?'selected':''}>${x}</option>`).join('')}</select>`;
return card(`<h3>${st.set?'Pengaturan':'Mari atur rencana Anda'}</h3>Level Jepang<br>${sel('lvl',['Pemula','N5','N4','N3+'],s.lvl)}<br>Paling sulit<br>${sel('hard',['Kanji','Kotoba','Percakapan','Materi hotel'],s.hard)}<br>Hari per minggu<br>${sel('dpw',[2,3,4,5,6,7],s.dpw)}<br>Menit per hari<br>${sel('min',[15,30,45,60,90],s.min)}<br>Intensitas<br>${sel('int',['Santai','Seimbang','Intensif'],s.int)}<br>Target ujian/kerja<br><input type="date" id="goal" value="${s.goal}"><br>`+B('Simpan',()=>{let o={start:s.start||Date.now()};['lvl','hard','dpw','min','int','goal'].forEach(k=>o[k]=$('#'+k).value);o.dpw=+o.dpw;o.min=Math.round(o.min*{Santai:.8,Seimbang:1,Intensif:1.2}[o.int]);if(s.min&&st.set&&o.int==s.int&&$('#min').value==s.min)o.min=s.min;st.set=o;save();go('Home')},'p'))+
card('<h3>Tampilan</h3>'+['light','dark'].map(t=>B(t=='light'?'Terang':'Gelap',()=>{st.theme=t;save();document.documentElement.dataset.theme=t})).join(' '))+card(`<h3>Cadangan data</h3><textarea id="bk" placeholder="Tempel data cadangan di sini untuk memulihkan"></textarea>`+B('Tampilkan data saya',()=>{$('#bk').value=JSON.stringify(st);$('#bk').select()})+' '+B('Pulihkan',()=>{try{let o=JSON.parse($('#bk').value);if(!o.days)throw 0;st=o;save();go('Home')}catch(e){$('#bk').value='Data tidak valid'}}))};
const NAV={Home:'Beranda',Rencana:'Rencana',Buku:'Buku teks',Kotoba:'Kotoba',Kanji:'Kanji',Grammar:'Grammar',Ujian:'Ujian',Progres:'Progres',Catatan:'Catatan',Atur:'Atur'};
function draw(){A=[];$('#n').innerHTML=Object.entries(NAV).map(([k,v])=>B(v,()=>go(k),view==k?'on':'')).join('');$('#m').innerHTML=(saved?'':card('Penyimpanan browser tidak tersedia; cadangkan data di Atur.'))+V[view]()}
const P={home:'M3 11l9-8 9 8v10h-6v-6H9v6H3z',cal:'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',folder:'M3 6h7l2 3h9v11H3z',note:'M5 3h14v18H5zM9 8h6M9 12h6M9 16h4',user:'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-5 15-5 16 0',card:'M7 4h13v13H7zM4 7v13h13',star:'M12 3l3 6 6 1-4.500 4 1 6-5.500-3-5.500 3 1-6L3 10l6-1z',check:'M5 12l5 5 9-10',pen:'M4 20l4-1L19 8l-3-3L5 16z',mark:'M9 15l-4 4h7l8-9-5-5-8 8z',erase:'M8 20l-5-5L14 4l7 7-9 9h9',undo:'M9 7L4 12l5 5M4 12h10a6 6 0 016 6',redo:'M15 7l5 5-5 5M20 12H10a6 6 0 00-6 6',plus:'M12 5v14M5 12h14'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-label="${n}"><path d="${P[n]}"/></svg>`;
const PC=[['#eef3ff','#c7d6ff'],['#e9fffb','#b5ece2'],['#fff8e3','#ffe9a0'],['#fbefff','#e6c8f5'],['#ffeaf1','#ffbdd4'],['#edf8e6','#c7eab0']];
const row=(i,icon,title,sub,done,fn)=>`<div class="row" style="background:${PC[i][0]}"><i>${ic(icon)}</i><div><b>${title}</b><small>${sub}</small></div>${B(done?'Done':'To do',fn)}</div>`;
st.td=st.td||{};
V.Home=()=>{if(!st.set)return V.Atur();let p=plan(),l=p.l,t=day(),d=new Date(),
rv=st.td[t+'r']||!p.rv.length,nw=st.td[t+'n']||!p.nw.length,ls=Object.values(st.done).includes(t),qz=st.ex.some(x=>x.d==t);
return `<h2>${d.toLocaleDateString('id-ID',{weekday:'long',day:'numeric'})} <small>${[rv,nw,ls,qz].filter(x=>!x).length} tugas · streak ${streak()}</small></h2>`+
['Normal','Ringan','Kejar'].map(x=>B(x=='Kejar'?'Catch-up':x,()=>{mode=x;draw()},mode==x?'p':'')).join(' ')+
row(0,'card','Ulasan kotoba',p.rv.length+' kata',rv,()=>go('Kartu',{a:p.rv,key:'r'}))+
row(1,'star','Kata baru',p.nw.length+' kata',nw,()=>go('Kartu',{a:p.nw,key:'n'}))+
(l?row(2,'folder',l.t,'Bab '+l.c+' · '+p.m+' menit rencana',ls,()=>go('Pelajaran',l.i)):'')+
row(3,'check','Kuis','10 soal',qz,()=>l?start(words(l),l.t):go('Ujian'))+
B('CONTINUE LEARNING',()=>l?go('Pelajaran',l.i):go('Ujian'),'p o')};
const card0=V.Kartu;V.Kartu=()=>{if(arg.key&&!arg.a[arg.k||0]){st.td[day()+arg.key]=1;save()}return card0()};
let ch=0;
const folder=(c,i)=>`<button class="fd" onclick="A[${A.push(()=>{ch=c;draw()})-1}]()"><svg viewBox="0 0 100 80"><g stroke="#141414" stroke-width=".8"><path fill="${PC[i][1]}" d="M2 8q0-6 6-6h36q5 0 8 10h40q6 0 6 6v50H2z"/><path fill="${PC[i][0]}" d="M2 8q0-6 6-6h36q5 0 8 14h40q6 0 6 6v50q0 6-6 6H8q-6 0-6-6z"/></g></svg><span>${CH[c]}</span></button>`;
V.Buku=()=>ch?B('Semua folder',()=>{ch=0;draw()})+`<h1>${CH[ch]}</h1>`+L.filter(l=>l.c==ch).map((l,i)=>row(i%6,'note',l.t,'Halaman '+l.p.join('-'),st.done[l.i],()=>go('Pelajaran',l.i))).join(''):
`<h1>Courses</h1><div class="grid">${[1,2,3,4,5].map((c,i)=>folder(c,i)).join('')}</div><p><a href="${ID}" target="_blank" rel="noopener">Buku teks resmi bahasa Indonesia</a></p>`;
st.nt=st.nt||(st.notes?[{t:'Catatan lama',g:'Catatan',b:st.notes}]:[]);
V.Catatan=()=>`<h1>Notes</h1>`+B(ic('plus')+' Add note',()=>{st.nt.unshift({t:'',g:'Belajar',b:''});save();draw()},'p o')+B(ic('pen')+' Sketch by hand',()=>go('Sketsa'),'o')+
st.nt.map((n,i)=>card(`<span class="tag">${esc(n.g)}</span><input placeholder="Judul" value="${esc(n.t)}" oninput="st.nt[${i}].t=this.value;save()">${n.img?`<img src="${n.img}" alt="Sketsa">`:''}<textarea placeholder="Satu ide per kartu" oninput="st.nt[${i}].b=this.value;save()">${esc(n.b)}</textarea>`+B('Hapus',()=>{st.nt.splice(i,1);save();draw()}))).join('');
let tool='pen',col='#1d4ed8';
V.Sketsa=()=>{let hist=[],fwd=[],x,e,on;
setTimeout(()=>{e=$('canvas');x=e.getContext('2d');x.fillStyle='#fffdf8';x.fillRect(0,0,600,780);hist=[e.toDataURL()];
const at=v=>{let r=e.getBoundingClientRect();return[(v.clientX-r.left)*600/r.width,(v.clientY-r.top)*780/r.height]};
e.onpointerdown=v=>{on=at(v)};e.onpointermove=v=>{if(!on)return;let q=at(v);x.strokeStyle=tool=='erase'?'#fffdf8':col;x.globalAlpha=tool=='mark'?.25:1;x.lineWidth={pen:4,mark:24,erase:34}[tool];x.lineCap='round';x.beginPath();x.moveTo(...on);x.lineTo(...q);x.stroke();on=q};
e.onpointerup=e.onpointercancel=()=>{if(on){on=0;hist.push(e.toDataURL());fwd=[]}}});
const load=u=>{let m=new Image;m.onload=()=>{x.globalAlpha=1;x.drawImage(m,0,0)};m.src=u};
return B('Cancel',()=>go('Catatan'))+' '+B(ic('undo'),()=>{if(hist.length>1){fwd.push(hist.pop());load(hist.at(-1))}})+' '+B(ic('redo'),()=>{if(fwd.length){hist.push(fwd.pop());load(hist.at(-1))}})+' '+
B('Done',()=>{st.nt.unshift({t:'Sketsa '+day(),g:'Tulisan tangan',b:'',img:e.toDataURL('image/jpeg',.6)});save();go('Catatan')},'p')+'<canvas width="600" height="780"></canvas>'+
['pen','mark','erase'].map(k=>B(ic(k),()=>{tool=k})).join(' ')+` <input type="color" aria-label="Warna" value="${col}" onchange="col=this.value">`};
st.me=st.me||{name:'Nama Anda',bio:'Belajar untuk SSW (i) Perhotelan',goal:'Bekerja di Jepang',city:'Indonesia',photo:''};
function photo(f){if(!f)return;let m=new Image;m.onload=()=>{let c=document.createElement('canvas'),s=Math.min(m.width,m.height);c.width=c.height=240;c.getContext('2d').drawImage(m,(m.width-s)/2,(m.height-s)/2,s,s,0,0,240,240);st.me.photo=c.toDataURL('image/jpeg',.8);save();draw()};m.src=URL.createObjectURL(f)}
V.Profil=()=>`<h1>Profile</h1>`+card(`<img class="av" src="${st.me.photo||'profile.jpg'}" alt="Foto profil"><h2 style="text-align:center">${esc(st.me.name)}</h2><p style="text-align:center">${esc(st.me.bio)}<br><small>${esc(st.me.goal)} · ${esc(st.me.city)}</small></p>`)+
card([['name','Nama'],['bio','Tentang saya'],['goal','Target'],['city','Lokasi']].map(([k,n])=>`<small>${n}</small><input value="${esc(st.me[k])}" onchange="st.me.${k}=this.value;save();draw()">`).join('')+'<small>Ganti foto</small><input type="file" accept="image/*" onchange="photo(this.files[0])">')+B('Pengaturan belajar dan cadangan',()=>go('Atur'),'p o');
const G=[['Home','Rencana','Progres'],['Buku','Kotoba','Kanji','Grammar','Ujian'],['Catatan'],['Profil','Atur']];
draw=()=>{A=[];let gi=view=='Pelajaran'?1:view=='Sketsa'?2:Math.max(0,G.findIndex(g=>g.includes(view)));
const nm={...NAV,Home:'Hari ini',Buku:'Materi',Profil:'Profil'};
$('#n').innerHTML=G[gi].map(k=>B(nm[k],()=>go(k),view==k?'on':'')).join('');
const nb=(i,icon,v)=>B(ic(icon),()=>{ch=0;go(v)},gi==i?'on':'');
$('#b').innerHTML='<div>'+nb(0,'home','Home')+nb(1,'folder','Buku')+nb(2,'note','Catatan')+'</div>'+nb(3,'user','Profil');
$('#m').innerHTML=(saved?'':card('Penyimpanan tidak tersedia; cadangkan data.'))+V[view]()};
if(st.theme)document.documentElement.dataset.theme=st.theme;draw();
