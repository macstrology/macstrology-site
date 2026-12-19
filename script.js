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
 tarot:{title:'Tarot yolculuğu',html:`<p class="modal-lead">Niyetini belirle ve bir kart seç. Açılım sembolik farkındalık ve eğlence amaçlıdır.</p><div class="tarot-grid">${['Geçmiş','Şimdi','Olası yön'].map((x,i)=>`<button class="tarot-card" data-card="${i}"><span>✦</span><b>${x}</b><small>Kartını seç</small></button>`).join('')}</div><div id="tarotResult" aria-live="polite"></div>`},
 durugoru:{title:'Duru görü',html:`<p class="modal-lead">Bir konu seç; sana düşünmek için sembolik bir mesaj sunalım.</p><form id="intuitionForm" class="app-form"><label>Hangi konuda düşünmek istiyorsun?<select><option>Aşk ve ilişkiler</option><option>Kariyer ve hedefler</option><option>Kişisel gelişim</option><option>Genel enerji</option></select></label><label>Sorun (isteğe bağlı)<textarea rows="3" placeholder="Aklından geçen soruyu yaz..."></textarea></label><button class="gold-btn">Sembolik mesajımı al</button></form><div id="intuitionResult"></div><p class="form-note">Duru görü bilimsel olarak doğrulanmış bir tahmin yöntemi değildir; içerik öz değerlendirme amaçlıdır.</p>`},
 yildizname:{title:'Yıldızname',html:`<p class="modal-lead">Geleneksel yıldızname temalı kişisel yorum için bilgilerini gir.</p><form id="starForm" class="app-form"><label>Adın<input required placeholder="Adın"></label><label>Doğum tarihin<input type="date" required></label><label>Yorum konusu<select><option>Genel yaşam temaları</option><option>Aşk ve ilişkiler</option><option>İş ve kariyer</option></select></label><button class="gold-btn">Yorum alanını aç</button></form><div id="starResult"></div><p class="form-note">Bu bölüm geleneksel ve kültürel sembollerden esinlenen yorumlar sunar; kesin gelecek bilgisi vermez.</p>`},
 spirituel:{title:'Spiritüel yaşam',html:`<p class="modal-lead">Kendine ayıracağın küçük bir mola seç.</p><div class="choice-list"><button data-practice="nefes"><span>☾</span><b>3 dakikalık nefes molası</b><small>Ritmini yavaşlat, ana dön.</small></button><button data-practice="meditasyon"><span>✧</span><b>Günlük farkındalık</b><small>Bugün neye alan açmak istiyorsun?</small></button><button data-practice="gunluk"><span>✎</span><b>Ay günlüğü</b><small>Duygularını birkaç cümleyle yaz.</small></button></div><div id="practiceResult"></div>`}
};
function openModule(key){if(key==='birth'){birth();return;}const m=modules[key];if(!m)return;openModal(m.title,m.html);if(key==='tarot'){$$('.tarot-card').forEach((b,i)=>b.addEventListener('click',()=>{const cards=[['Yıldız','Umut, iyileşme ve ilham. Küçük adımlarla yeniden güven inşa etmeyi hatırlatır.'],['Güç','Sabır ve şefkatle ilerlemek. Gerçek güç bazen yumuşak kalabilmektir.'],['Denge','Farklı ihtiyaçların arasında uyum aramak. Acele etmeden orta yolu keşfet.'],['Ay','Belirsizlikte sezgilerini dinlerken gerçekleri de kontrol etmeyi hatırla.'],['Güneş','Açıklık, canlılık ve kendini ifade etme zamanı.']];const c=cards[Math.floor(Math.random()*cards.length)];$('#tarotResult').innerHTML=`<div class="result-card"><span>${['Geçmiş','Şimdi','Olası yön'][i]} kartın</span><strong>${c[0]}</strong><p>${c[1]}</p><small>Bu kart yorumu semboliktir; geleceği kesin olarak göstermez.</small></div>`;$$('.tarot-card').forEach(x=>x.disabled=true);}));}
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
const horoscopeSigns = [
  ['aries','Koç','♈',[
    'Bugün bekleyen bir işi başlatmak için enerjin yüksek. Her şeyi aynı anda çözmeye çalışma; ilk somut adım yeterli.',
    'İletişimde doğrudanlığın işini kolaylaştırabilir. Yine de önemli bir konuşmada karşındakini dinlemek için kendine zaman tanı.',
    'Kariyerinde inisiyatif almak isteyebilirsin. Acele karar vermek yerine hedefini ve önceliğini netleştir.',
    'Kendine ayıracağın kısa bir mola motivasyonunu tazeleyebilir. Günün temposunu sen belirle.'
  ]],
  ['taurus','Boğa','♉',[
    'Bugün güven ve istikrar arayışın öne çıkıyor. Küçük ama düzenli bir adım uzun vadede daha iyi hissettirebilir.',
    'Maddi konularda plan yapmak için uygun bir gün. İhtiyaçlarınla isteklerini birbirinden ayırmayı dene.',
    'Yakın ilişkilerinde sakin ve açık bir iletişim kurabilirsin. Duygularını ertelemeden, yumuşakça ifade et.',
    'Konfor alanından küçük bir adımla çıkmak yeni bir fikir getirebilir. Değişimin tamamını bugün yapmak zorunda değilsin.'
  ]],
  ['gemini','İkizler','♊',[
    'Merakın bugün sana yeni bir kapı açabilir. Bir süredir ertelediğin konuşmayı veya araştırmayı başlat.',
    'Aynı anda çok fazla konuya dağılmamaya dikkat et. Önceliklerini yazmak zihnini toparlayabilir.',
    'Sosyal çevrenden gelecek bir fikir ufkunu genişletebilir. Duyduğun her şeyi kendi süzgecinden geçir.',
    'Bugün öğrenmek ve paylaşmak için güzel bir alan var. Küçük bir bilgi alışverişi büyük bir ilham verebilir.'
  ]],
  ['cancer','Yengeç','♋',[
    'Duygusal ihtiyaçlarını fark etmek bugün önemli. Herkesi düşünürken kendine de aynı özeni göstermeyi unutma.',
    'Ev ve aile konuları gündeminde olabilir. Sakin bir konuşma, bir süredir birikenleri hafifletebilir.',
    'İşlerinde sezgilerin kadar somut verileri de dikkate al. Böylece daha dengeli bir karar verebilirsin.',
    'Bugün dinlenmek de üretkenliğin bir parçası. Kendine güvenli ve huzurlu bir alan aç.'
  ]],
  ['leo','Aslan','♌',[
    'Kendini ifade etmek için istekli olabilirsin. Parlamak için başkalarını gölgede bırakman gerekmediğini hatırla.',
    'Yaratıcı bir fikir gününe renk katabilir. Onu küçük bir plana dönüştürerek ilerlet.',
    'İlişkilerinde takdir etmek ve takdir görmek öne çıkabilir. Beklentini açıkça söylemek yanlış anlaşılmaları azaltır.',
    'Sorumluluklarını paylaşmak yükünü hafifletebilir. Her şeyi tek başına üstlenmek zorunda değilsin.'
  ]],
  ['virgo','Başak','♍',[
    'Detaylara dikkat etmen bugün avantaj sağlayabilir. Ancak kusursuzluk arayışının ilerlemene engel olmasına izin verme.',
    'Günlük düzeninde küçük bir iyileştirme yapmak zihnini rahatlatabilir. En basit adımdan başla.',
    'Bir işi tamamlamak için planını sadeleştir. Önce gerçekten önemli olanı bitir.',
    'Kendine karşı daha anlayışlı ol. Bugün gösterdiğin çaba, sonuç kadar değerli.'
  ]],
  ['libra','Terazi','♎',[
    'Denge kurma ihtiyacın öne çıkıyor. Başkalarını memnun ederken kendi sınırlarını da koru.',
    'Bir ilişkide açık ve nazik bir konuşma rahatlama sağlayabilir. Varsaymak yerine sormayı seç.',
    'Estetik veya yaratıcı bir uğraş sana iyi gelebilir. Gün içinde kendine küçük bir keyif alanı ayır.',
    'Kararsız kaldığında seçeneklerini yazıp önceliklerine göre değerlendir. Herkesi aynı anda memnun etmek zorunda değilsin.'
  ]],
  ['scorpio','Akrep','♏',[
    'Derinleşmek istediğin bir konuya odaklanabilirsin. Bilgi toplarken acele sonuçlara varmaktan kaçın.',
    'Bugün sınırlarını netleştirmek sana iyi gelebilir. Güven, açık ve tutarlı davranışlarla güçlenir.',
    'Bir hedefin için strateji oluştur. Her planı herkesle paylaşmak zorunda değilsin; adımlarını sağlamlaştır.',
    'Duygularını bastırmak yerine anlamaya çalış. Kendine dürüst olmak yeni bir bakış açısı kazandırabilir.'
  ]],
  ['sagittarius','Yay','♐',[
    'Yeni şeyler keşfetme isteğin artabilir. Büyük bir değişimden önce küçük bir araştırma gezisi bile ilham verebilir.',
    'Hedeflerini büyütürken gerçekçi bir takvim belirle. Özgürlük, iyi bir planla daha sürdürülebilir olur.',
    'Eğitim, seyahat veya yeni bir beceri gündemine gelebilir. Merak ettiğin konuda ilk adımı at.',
    'Açık sözlülüğünü nezaketle birleştirmek bugün işini kolaylaştırır. Her fikrin aynı anda söylenmesi gerekmez.'
  ]],
  ['capricorn','Oğlak','♑',[
    'Sorumlulukların yoğunlaşabilir. Öncelik sırası belirlemek ve gerektiğinde destek istemek verimini artırır.',
    'Uzun vadeli bir hedefini gözden geçirmek için iyi bir gün. Küçük ilerlemeleri de başarı olarak gör.',
    'İş ve özel yaşam arasında daha dengeli bir tempo kurmaya çalış. Dinlenmek planının parçası olsun.',
    'Deneyimin sana yol gösterebilir; yine de yeni yöntemlere açık kal. Esnek olmak gücünü azaltmaz.'
  ]],
  ['aquarius','Kova','♒',[
    'Farklı düşünme biçimin yeni bir çözüm üretebilir. Fikrini paylaşırken uygulanabilir bir örnek de sun.',
    'Arkadaşlıklar ve ekip çalışmaları gündeminde olabilir. Ortak hedefi netleştirmek iş birliğini güçlendirir.',
    'Rutin dışına çıkmak zihnini canlandırabilir. Küçük bir yenilik bile gününe hareket katabilir.',
    'Bağımsızlık ihtiyacınla yakınlık ihtiyacını birlikte değerlendirebilirsin. Açık iletişim denge kurmana yardım eder.'
  ]],
  ['pisces','Balık','♓',[
    'Hayal gücün bugün güçlü olabilir. İlhamını somut bir not veya küçük bir üretimle destekle.',
    'Başkalarının duygularını üstlenmemeye dikkat et. Şefkat göstermek, kendi sınırlarından vazgeçmek değildir.',
    'Yaratıcı veya ruhsal bir uğraş sana iyi gelebilir. Kendine sessiz ve sakin bir zaman ayır.',
    'Önemli bir karar öncesinde hislerini gerçeklerle birlikte değerlendir. Hem kalbine hem de bilgine alan aç.'
  ]]
];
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
    card.append(heading, paragraph);
    grid.append(card);
  });
}
function loadDailyHoroscopes(){
  const grid = $('#horoscopeGrid');
  if(!grid) return;
  const now = new Date();
  const dayNumber = Math.floor((Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()) - Date.UTC(now.getFullYear(),0,0)) / 86400000);
  dailyHoroscopeItems = horoscopeSigns.map(([key,name,symbol,texts]) => ({
    key,name,symbol,text:texts[(dayNumber + horoscopeSigns.findIndex(s=>s[0]===key)) % texts.length]
  }));
  const dateEl = $('#horoscopeDate');
  if(dateEl) dateEl.textContent = new Intl.DateTimeFormat('tr-TR',{dateStyle:'long'}).format(now) + ' · MACstrology günlük yorumu';
  renderDailyHoroscopes();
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
