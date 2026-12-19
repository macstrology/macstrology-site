const $ = (s, root=document) => root.querySelector(s);
const modal = $('#appModal');
const modalBody = $('#modalBody');
const modalTitle = $('#modalTitle');
const toast = $('#toast');
let toastTimer;
function notify(text){ toast.textContent=text; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.classList.remove('show'),2800); }
function openModal(title, html){ modalTitle.textContent=title; modalBody.innerHTML=html; modal.showModal(); }
function closeModal(){ modal.close(); }
const signForDate = date => {
  const m=date.getMonth()+1,d=date.getDate();
  if((m===3&&d>=21)||(m===4&&d<=19))return 'Koç'; if((m===4&&d>=20)||(m===5&&d<=20))return 'Boğa';
  if((m===5&&d>=21)||(m===6&&d<=20))return 'İkizler'; if((m===6&&d>=21)||(m===7&&d<=22))return 'Yengeç';
  if((m===7&&d>=23)||(m===8&&d<=22))return 'Aslan'; if((m===8&&d>=23)||(m===9&&d<=22))return 'Başak';
  if((m===9&&d>=23)||(m===10&&d<=22))return 'Terazi'; if((m===10&&d>=23)||(m===11&&d<=21))return 'Akrep';
  if((m===11&&d>=22)||(m===12&&d<=21))return 'Yay'; if((m===12&&d>=22)||(m===1&&d<=19))return 'Oğlak';
  if((m===1&&d>=20)||(m===2&&d<=18))return 'Kova'; return 'Balık';
};
function login(){openModal('MACstrology hesabın', `<p class="modal-lead">Kendi gökyüzü yolculuğuna kaldığın yerden devam et.</p><form id="loginForm" class="app-form"><label>E-posta<input type="email" placeholder="ornek@mail.com" required></label><label>Şifre<input type="password" placeholder="Şifren" minlength="6" required></label><button class="gold-btn" type="submit">Giriş yap</button></form><p class="form-note">Üyelik altyapısı henüz bağlanmadı. Bu ekran şu an arayüz önizlemesidir.</p>`); $('#loginForm').addEventListener('submit',e=>{e.preventDefault();notify('Giriş sistemi sunucu bağlantısı bekliyor.');});}
function birth(){openModal('Doğum haritanı oluştur', `<p class="modal-lead">Haritanın hesaplanabilmesi için doğum bilgilerini gir.</p><form id="birthForm" class="app-form"><label>Adın<input name="name" placeholder="Adın" required></label><label>Doğum tarihi<input name="date" type="date" required></label><label>Doğum saati<input name="time" type="time" required></label><label>Doğum yeri<input name="place" placeholder="Şehir, ülke" required></label><button class="gold-btn" type="submit">Bilgilerimi gönder ↗</button></form><p class="form-note">Yükselen, evler ve gezegen dereceleri için hassas astronomik hesaplama motoru ayrıca bağlanacak.</p>`); $('#birthForm').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget);const date=new Date(f.get('date')+'T12:00:00');openModal('Bilgilerin alındı',`<div class="result-orb">☾</div><p class="modal-lead">${escapeHtml(f.get('name'))}, doğum bilgilerini aldık.</p><div class="result-card"><span>Güneş burcu ön bilgisi</span><strong>${signForDate(date)}</strong><small>Bu yalnızca tarih aralığına göre belirlenen Güneş burcu ön bilgisidir. Tam doğum haritan henüz hesaplanmadı.</small></div><p class="form-note">Doğum bilgilerin bu prototipte sunucuya gönderilmez veya kaydedilmez.</p>`);});}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
const modules={
 tarot:{title:'Tarot yolculuğu',html:`<p class="modal-lead">Niyetini belirle. 78 kartlık desteden geçmiş, şimdi ve olası yön için üç kart seç. Açılım sembolik farkındalık ve eğlence amaçlıdır.</p><div class="tarot-grid">${['Geçmiş','Şimdi','Olası yön'].map((x,i)=>`<button class="tarot-card" data-card="${i}"><span>✦</span><b>${x}</b><small>Kartını seç</small></button>`).join('')}</div><div id="tarotResult" aria-live="polite"></div>`},
 durugoru:{title:'Duru görü',html:`<p class="modal-lead">Bir konu seç; sana düşünmek için sembolik bir mesaj sunalım.</p><form id="intuitionForm" class="app-form"><label>Hangi konuda düşünmek istiyorsun?<select><option>Aşk ve ilişkiler</option><option>Kariyer ve hedefler</option><option>Kişisel gelişim</option><option>Genel enerji</option></select></label><label>Sorun (isteğe bağlı)<textarea rows="3" placeholder="Aklından geçen soruyu yaz..."></textarea></label><button class="gold-btn">Sembolik mesajımı al</button></form><div id="intuitionResult"></div><p class="form-note">Duru görü bilimsel olarak doğrulanmış bir tahmin yöntemi değildir; içerik öz değerlendirme amaçlıdır.</p>`},
 yildizname:{title:'Yıldızname',html:`<p class="modal-lead">Geleneksel yıldızname temalı kişisel yorum için bilgilerini gir.</p><form id="starForm" class="app-form"><label>Adın<input required placeholder="Adın"></label><label>Doğum tarihin<input type="date" required></label><label>Yorum konusu<select><option>Genel yaşam temaları</option><option>Aşk ve ilişkiler</option><option>İş ve kariyer</option></select></label><button class="gold-btn">Yorum alanını aç</button></form><div id="starResult"></div><p class="form-note">Bu bölüm geleneksel ve kültürel sembollerden esinlenen yorumlar sunar; kesin gelecek bilgisi vermez.</p>`},
 spirituel:{title:'Spiritüel yaşam',html:`<p class="modal-lead">Kendine ayıracağın küçük bir mola seç.</p><div class="choice-list"><button data-practice="nefes"><span>☾</span><b>3 dakikalık nefes molası</b><small>Ritmini yavaşlat, ana dön.</small></button><button data-practice="meditasyon"><span>✧</span><b>Günlük farkındalık</b><small>Bugün neye alan açmak istiyorsun?</small></button><button data-practice="gunluk"><span>✎</span><b>Ay günlüğü</b><small>Duygularını birkaç cümleyle yaz.</small></button></div><div id="practiceResult"></div>`}
};
function openModule(key){if(key==='birth'){birth();return;}const m=modules[key];if(!m)return;openModal(m.title,m.html);if(key==='tarot'){
  const majors=[
    ['Deli','Yeni bir başlangıç, merak ve bilinmeyene açık olma.','Adım atmadan önce riskleri ve ihtiyaç duyduğun desteği düşün.'],
    ['Büyücü','Becerilerini bir araya getirerek niyetini eyleme dönüştürme.','Elindeki kaynakları somut bir plana bağla.'],
    ['Azize','İç ses, sessizlik ve henüz netleşmemiş bilgiler.','Sezgini dinle; önemli kararlarda doğrulanabilir bilgiyi de ara.'],
    ['İmparatoriçe','Yaratıcılık, beslenme, üretkenlik ve şefkat.','Büyümesi için emek verdiğin şeye zaman ayır.'],
    ['İmparator','Yapı, sınırlar, düzen ve sorumluluk.','Kontrol etmeye çalışmak yerine sürdürülebilir bir düzen kur.'],
    ['Başrahip','Gelenek, öğrenme, rehberlik ve ortak değerler.','Bir yöntemi benimsemeden önce sana gerçekten uyup uymadığını sorgula.'],
    ['Âşıklar','Değerlerle uyumlu seçimler ve ilişkilerde açıklık.','Kararını beklentilerden çok temel değerlerine göre değerlendir.'],
    ['Savaş Arabası','Odak, irade ve farklı yönleri aynı hedefte toplama.','Hedefini netleştir ve dikkatini dağıtanları azalt.'],
    ['Güç','Sabır, öz şefkat ve sakin cesaret.','Zorlayıcı bir konuda sertlik yerine kararlı bir yumuşaklık dene.'],
    ['Ermiş','İçe dönüş, araştırma ve kendi yanıtını arama.','Biraz yalnız zaman ayırıp düşüncelerini yaz.'],
    ['Kader Çarkı','Değişim, döngüler ve kontrolün dışındaki koşullar.','Değiştirebildiğin alanlara odaklan, geri kalanına esneklik tanı.'],
    ['Adalet','Denge, dürüstlük ve sonuçları değerlendirme.','Karar verirken tüm tarafların gerçeklerini hesaba kat.'],
    ['Asılan Adam','Bekleme, perspektif değişimi ve bırakabilme.','Aynı noktada ısrar etmek yerine konuya başka açıdan bak.'],
    ['Ölüm','Bir dönemin kapanması ve dönüşüm.','Artık işlevini yitirmiş bir alışkanlığı geride bırakmayı düşün.'],
    ['Denge','Ölçülülük, uyum ve aşırılıklar arasında denge.','Küçük ve istikrarlı adımlar seç.'],
    ['Şeytan','Bağlılıklar, tekrar eden döngüler ve arzular.','Seni sınırlayan alışkanlığın ne sağladığını ve bedelini incele.'],
    ['Kule','Sarsılan kabuller ve gerçeği yeniden görme.','Planın değişirse önce güvenliğini ve temel ihtiyaçlarını koru.'],
    ['Yıldız','Umut, iyileşme ve ilham.','İyileşmeyi destekleyen küçük bir rutine alan aç.'],
    ['Ay','Belirsizlik, hayal gücü ve bilinçaltı temalar.','Varsayımla gerçeği ayır; netleşmeyen konularda acele etme.'],
    ['Güneş','Açıklık, canlılık ve kendini ifade etme.','İyi giden şeyleri fark et ve başarını paylaş.'],
    ['Mahkeme','Farkındalık, değerlendirme ve yeni bir çağrı.','Geçmiş deneyimlerinden ders çıkarıp bilinçli bir seçim yap.'],
    ['Dünya','Tamamlanma, bütünlük ve bir döngüyü kapatma.','Emeğini takdir et ve bir sonraki aşamayı sakince planla.']
  ].map(x=>({name:x[0],meaning:x[1],reflection:x[2]}));
  const suits=[
    {name:'Değnek',theme:'yaratıcılık, girişim ve motivasyon',verb:'bir fikri eyleme dönüştürme'},
    {name:'Kupa',theme:'duygular, yakınlık ve ilişkiler',verb:'duygusal ihtiyaçları ifade etme'},
    {name:'Kılıç',theme:'düşünceler, iletişim ve kararlar',verb:'netlik arama ve seçenekleri tartma'},
    {name:'Tılsım',theme:'iş, kaynaklar ve somut güven',verb:'istikrarlı emek ve kaynak yönetimi'}
  ];
  const ranks=[
    ['As','yeni bir potansiyel ve başlangıç','Bu alanda küçük bir başlangıç fırsatını fark et.'],
    ['İki','denge kurma ve iki seçenek','Seçeneklerini karşılaştır ve önceliğini belirle.'],
    ['Üç','iş birliği ve ilk gelişme','Destek alabileceğin kişileri ve ortak hedefi düşün.'],
    ['Dört','istikrar ve sağlam temel','Mevcut düzeninin hangi kısmını korumak istediğini belirle.'],
    ['Beş','gerilim ve farklılıklarla karşılaşma','Çatışmanın altında yatan ihtiyacı anlamaya çalış.'],
    ['Altı','paylaşım ve uyum arayışı','Alışverişte karşılıklılığı ve dengeyi gözet.'],
    ['Yedi','sabır, değerlendirme ve strateji','Sonuca varmadan önce seçeneklerini yeniden gözden geçir.'],
    ['Sekiz','hareket, pratik ve ilerleme','Düzenli tekrar ve küçük adımlarla ilerle.'],
    ['Dokuz','olgunlaşma ve kişisel dayanıklılık','Kendi sınırlarını ve tamamladığın işleri fark et.'],
    ['On','bir döngünün tamamlanması ve sorumluluk','Yükünü paylaşabileceğin veya sadeleştirebileceğin noktayı bul.'],
    ['Uşak','merak ve öğrenmeye açıklık','Yeni bir beceriye veya bakış açısına alan aç.'],
    ['Şövalye','hareket, arayış ve kararlılık','Enerjini tek bir hedefe yöneltmeden önce hızını ayarla.'],
    ['Kraliçe','olgunluk, sezgi ve bakım','Bu alanda hem kendine hem başkalarına nasıl alan açtığını düşün.'],
    ['Kral','sorumluluk, ustalık ve yön belirleme','Bilgini dengeli ve adil bir biçimde kullan.']
  ];
  const minors=suits.flatMap(suit=>ranks.map(rank=>({
    name:rank[0]+' '+suit.name,
    meaning:rank[1]+'; '+suit.theme+'.',
    reflection:rank[2]+' Bu kartın alanı: '+suit.verb+'.'
  })));
  const deck=[...majors,...minors];
  const drawn=[];
  $('.tarot-card').forEach((button,i)=>button.addEventListener('click',()=>{
    if(button.disabled)return;
    const available=deck.filter(card=>!drawn.includes(card));
    const card=available[Math.floor(Math.random()*available.length)];
    drawn.push(card);
    button.disabled=true;
    button.querySelector('span').textContent='✧';
    button.querySelector('b').textContent=card.name;
    button.querySelector('small').textContent='Kart açıldı';
    const result=document.createElement('div');
    result.className='result-card';
    const position=document.createElement('span');
    position.textContent=['Geçmişten gelen tema','Şu anki tema','Üzerinde düşünebileceğin yön'][i];
    const title=document.createElement('strong');
    title.textContent=card.name;
    const meaning=document.createElement('p');
    meaning.textContent=card.meaning;
    const reflection=document.createElement('p');
    reflection.textContent=card.reflection;
    result.append(position,title,meaning,reflection);
    $('#tarotResult').append(result);
    if(drawn.length===3){
      const note=document.createElement('small');
      note.className='form-note';
      note.textContent='78 kartlık desteden üç farklı kart seçildi. Bu açılım sembolik öz değerlendirme ve eğlence amaçlıdır; geleceği kesin olarak öngörmez ve önemli kararların yerine geçmez.';
      $('#tarotResult').append(note);
      const again=document.createElement('button');
      again.className='gold-btn';
      again.textContent='Yeni açılım yap';
      again.addEventListener('click',()=>openModule('tarot'));
      $('#tarotResult').append(again);
    }
  }));
}
if(key==='durugoru')$('#intuitionForm').addEventListener('submit',e=>{e.preventDefault();$('#intuitionResult').innerHTML='<div class="result-card"><strong>Bugünün düşünce notu</strong><p>Yanıtı hemen bulmak zorunda değilsin. Önce hangi ihtiyacının duyulmayı beklediğini fark et; sonra küçük ve gerçekçi bir adım seç.</p></div>';});
if(key==='yildizname')$('#starForm').addEventListener('submit',e=>{e.preventDefault();const name=escapeHtml(e.currentTarget.querySelector('input').value);$('#starResult').innerHTML=`<div class="result-card"><strong>${name} için yorum alanı hazır</strong><p>Geleneksel sembolik yorum modülü, doğrulanabilir kaynak ve yöntemlerle bir sonraki aşamada geliştirilecek.</p></div>`;});
if(key==='spirituel'){$$('.choice-list button').forEach(b=>b.addEventListener('click',()=>{$('#practiceResult').innerHTML=`<div class="result-card"><strong>${b.querySelector('b').textContent}</strong><p>${b.dataset.practice==='nefes'?'Burnundan yavaşça nefes al, kısa bir an bekle ve daha uzun sürede ver. Bunu rahat ettiğin tempoda birkaç kez tekrarla.':b.dataset.practice==='meditasyon'?'Gözlerini dinlendirebileceğin bir noktaya bırak. Şu an bedeninde ve zihninde neler olduğunu yargılamadan fark et.':'Bugün gökyüzüne bakınca aklına gelen üç kelimeyi ve hislerini not et.'}</p></div>`;}));}}
function $$(s){return [...document.querySelectorAll(s)];}
$('#loginBtn').addEventListener('click',login);
$('#birthBtn').addEventListener('click',birth);
$('#premiumBtn').addEventListener('click',()=>openModal('MACstrology Premium',`<p class="modal-lead">Kişisel gökyüzü yolculuğunu daha derinleştirmek için tasarlanan üyelik.</p><div class="result-card"><strong>Premium ile planlananlar</strong><ul><li>Detaylı doğum haritası raporları</li><li>Kişisel transit ve dönem analizleri</li><li>Genişletilmiş tarot açılımları</li><li>Reklamsız ve kaydedilebilir içerikler</li></ul><small>Fiyatlandırma, ödeme ve üyelik sistemi henüz etkinleştirilmedi.</small></div><button class="gold-btn" id="premiumNotify">Lansmandan haberdar et</button>`));
$('#modalClose').addEventListener('click',closeModal);modal.addEventListener('click',e=>{if(e.target===modal)closeModal();});
$$('[data-module]').forEach(el=>el.addEventListener('click',e=>{e.preventDefault();openModule(el.dataset.module);}));
$$('a[href="#kesfet"],a[href="#gokyuzu"],a[href="#premium"]').forEach(a=>a.addEventListener('click',()=>{if($('.topbar nav').classList.contains('open'))$('.topbar nav').classList.remove('open');}));
$('.menu').addEventListener('click',()=>$('.topbar nav').classList.toggle('open'));
document.addEventListener('click',e=>{if(e.target.id==='premiumNotify'){notify('Premium duyuru listesi için e-posta altyapısı sonraki aşamada bağlanacak.');}});




/* MACstrology original daily horoscope content — no external publisher or advertising. */

/* Daily horoscope readings generated from live Swiss Ephemeris transits. */
let dailyHoroscopeItems = [];
function renderDailyHoroscopes(){
  const grid = $('#horoscopeGrid');
  if(!grid) return;
  const selected = $('#horoscopeSign')?.value || 'all';
  const rows = dailyHoroscopeItems.filter(item => selected === 'all' || item.key === selected);
  grid.innerHTML = '';
  rows.forEach(item => {
    const card = document.createElement('article');
    card.className = 'horoscope-card';
    const heading = document.createElement('h3');
    heading.textContent = item.symbol + ' ' + item.name;
    const paragraph = document.createElement('p');
    paragraph.textContent = item.text;
    const evidence = document.createElement('small');
    evidence.className = 'horoscope-evidence';
    evidence.textContent = 'Gökyüzü dayanağı: ' + item.transits.slice(0,3).map(t =>
      t.planet_name + ' ' + t.transit_sign + ' ' + t.degree + '° · ' + t.house_from_sun_sign + '. ev'
    ).join(' | ');
    card.append(heading, paragraph, evidence);
    grid.append(card);
  });
}
async function loadDailyHoroscopes(){
  const grid = $('#horoscopeGrid');
  if(!grid) return;
  const dateEl = $('#horoscopeDate');
  grid.innerHTML = '<div class="horoscope-loading">Gerçek gezegen geçişlerinden günlük yorumlar hazırlanıyor…</div>';
  try{
    const response = await fetch('https://macstrology-site.onrender.com/api/horoscope/daily',{
      method:'POST',
      headers:{'Accept':'application/json','Content-Type':'application/json'},
      body:JSON.stringify({datetime_utc:null})
    });
    if(!response.ok) throw new Error('Günlük yorum API yanıtı: '+response.status);
    const result = await response.json();
    if(!Array.isArray(result.readings) || result.readings.length!==12) throw new Error('12 burç yorumu alınamadı');
    dailyHoroscopeItems = result.readings;
    if(dateEl){
      const date = new Date(result.datetime_utc);
      dateEl.textContent = new Intl.DateTimeFormat('tr-TR',{dateStyle:'long',timeZone:'Europe/Istanbul'}).format(date)
        + ' · Gerçek transitler ve MACstrology yorum motoru';
    }
    renderDailyHoroscopes();
  }catch(error){
    grid.innerHTML = '<div class="horoscope-error">Günlük transit yorumları şu anda yüklenemedi. Sunucu ilk istekte uyanıyor olabilir; biraz sonra yeniden deneyebilirsin.</div>';
    if(dateEl) dateEl.textContent='Swiss Ephemeris verileri bekleniyor';
  }
}
$('#horoscopeSign')?.addEventListener('change',renderDailyHoroscopes);
loadDailyHoroscopes();



/* Live astronomical positions from the MACstrology Swiss Ephemeris API. */
async function loadLiveSky(){
  const statusEl = $('#skyStatus');
  const dataEl = $('#skyData');
  const updatedEl = $('#skyUpdated');
  if(!dataEl) return;
  const apiBase = 'https://macstrology-site.onrender.com';
  const names = {
    Sun:'Güneş', Moon:'Ay', Mercury:'Merkür', Venus:'Venüs', Mars:'Mars',
    Jupiter:'Jüpiter', Saturn:'Satürn', Uranus:'Uranüs', Neptune:'Neptün', Pluto:'Plüton'
  };
  try{
    if(statusEl) statusEl.textContent='Gerçek gökyüzü verileri alınıyor…';
    const response = await fetch(apiBase + '/api/sky/today', {method:'POST',headers:{'Accept':'application/json','Content-Type':'application/json'},body:JSON.stringify({datetime_utc:null})});
    if(!response.ok) throw new Error('API yanıtı: '+response.status);
    const result = await response.json();
    if(!result.planets || !result.planets.Sun || !result.planets.Moon) throw new Error('Gezegen verileri eksik');
    dataEl.innerHTML='';
    ['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn'].forEach(key=>{
      const body=result.planets[key];
      if(!body) return;
      const line=document.createElement('div');
      line.className='sky-position';
      const label=document.createElement('span');
      label.textContent=names[key];
      const value=document.createElement('strong');
      value.textContent=body.sign+' '+body.degree+'° '+String(body.minute).padStart(2,'0')+'\u2032'+(body.retrograde?' ℞':'');
      line.append(label,value);
      dataEl.append(line);
    });
    if(statusEl) statusEl.textContent='Gezegen konumları güncel';
    if(updatedEl){
      const timestamp=new Date(result.datetime_utc);
      updatedEl.textContent='Swiss Ephemeris 3 · '+new Intl.DateTimeFormat('tr-TR',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Istanbul'}).format(timestamp)+' · UTC+3';
    }
  }catch(error){
    if(statusEl) statusEl.textContent='Gökyüzü verilerine şu anda ulaşılamıyor';
    dataEl.textContent='Gökyüzü verisi alınırken bağlantı hatası oluştu. Lütfen biraz sonra yeniden dene.';
    if(updatedEl) updatedEl.textContent='Astronomik veri bağlantısı yeniden denenecek.';
  }
}
loadLiveSky();
