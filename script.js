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
const SUPABASE_URL='https://faywrszhoslawpihljzx.supabase.co';
const SUPABASE_PUBLISHABLE_KEY='sb_publishable_qCAT42yQFIvRaA-JjKEu6w_o4DqqHgk';
const supabaseClient=window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
let currentUser=null;
supabaseClient.auth.getSession().then(({data})=>{currentUser=data.session?.user||null;updateLoginButton();});
supabaseClient.auth.onAuthStateChange((_event,session)=>{currentUser=session?.user||null;updateLoginButton();});
function updateLoginButton(){const button=$('#loginBtn');if(button)button.textContent=currentUser?'Hesabım':'Giriş Yap';}
function login(){
 if(currentUser){openAccount();return;}
 openAuthForm('login');
}
function openAuthForm(mode='login'){
 const signup=mode==='signup';
 openModal(signup?'MACstrology’ye katıl':'Hesabına giriş yap',`<p class="modal-lead">${signup?'Gökyüzü yolculuğunu ve fal geçmişini hesabında sakla.':'Kaldığın yerden devam et.'}</p>
 <form id="authForm" class="app-form">
 ${signup?'<label>Adın<input name="displayName" autocomplete="name" maxlength="80" required></label>':''}
 <label>E-posta<input name="email" type="email" autocomplete="email" placeholder="ornek@mail.com" required></label>
 <label>Şifre<input name="password" type="password" autocomplete="${signup?'new-password':'current-password'}" minlength="6" required></label>
 <button class="gold-btn" id="authSubmit" type="submit">${signup?'Üye ol':'Giriş yap'}</button>
 </form>
 <p class="form-note" id="authMessage" aria-live="polite"></p>
 <p class="form-note">${signup?'Zaten hesabın var mı?':'Henüz hesabın yok mu?'} <button type="button" class="text-link" id="authSwitch">${signup?'Giriş yap':'Üye ol'}</button></p>`);
 $('#authSwitch').addEventListener('click',()=>openAuthForm(signup?'login':'signup'));
 $('#authForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const form=new FormData(e.currentTarget),email=String(form.get('email')).trim(),password=String(form.get('password'));
  const button=$('#authSubmit'),message=$('#authMessage');button.disabled=true;message.textContent='İşlemin yapılıyor…';
  try{
   if(signup){
    const displayName=String(form.get('displayName')).trim();
    const {data,error}=await supabaseClient.auth.signUp({email,password,options:{data:{display_name:displayName},emailRedirectTo:window.location.origin}});
    if(error)throw error;
    if(data.session){notify('Hesabın oluşturuldu!');closeModal();}
    else message.textContent='Kayıt isteğin alındı. E-posta adresine gelen doğrulama bağlantısına tıkla, ardından giriş yap.';
   }else{
    const {error}=await supabaseClient.auth.signInWithPassword({email,password});
    if(error)throw error;
    notify('Hoş geldin!');closeModal();
   }
  }catch(error){message.textContent=error.message||'İşlem tamamlanamadı.';}
  finally{button.disabled=false;}
 });
}
async function openAccount(){
 const {data:{user}}=await supabaseClient.auth.getUser();
 if(!user){currentUser=null;updateLoginButton();openAuthForm('login');return;}
 const {data:readings,error}=await supabaseClient.from('coffee_readings').select('id,topic,interpretation,created_at').order('created_at',{ascending:false}).limit(30);
 if(error){notify('Fal geçmişi alınamadı: '+error.message);return;}
 const rows=readings||[];
 const list=rows.length?rows.map(item=>'<article class="result-card reading-history-item"><small>'+new Date(item.created_at).toLocaleString('tr-TR')+' · '+escapeHtml(item.topic)+'</small><p>☕ Kayıtlı kahve falın</p><button type="button" class="text-link" data-open-reading="'+item.id+'">Falımı aç ↗</button><button type="button" class="text-link" data-delete-reading="'+item.id+'">Bu falı sil</button></article>').join(''):'<p class="form-note">Henüz kayıtlı falın yok. İlk falını baktırdığında burada göreceksin.</p>';
 openModal('Hesabım',`<p class="modal-lead">${escapeHtml(user.email||'MACstrology üyesi')}</p><h3>Fal geçmişim</h3><div>${list}</div><button class="gold-btn" id="signOutBtn" type="button">Çıkış yap</button>`);
 $('#signOutBtn').addEventListener('click',async()=>{const {error}=await supabaseClient.auth.signOut();if(error){notify(error.message);return;}notify('Çıkış yaptın.');closeModal();});
 modalBody.querySelectorAll('[data-open-reading]').forEach(button=>button.addEventListener('click',()=>{
  const item=rows.find(row=>row.id===button.dataset.openReading);
  if(!item)return;
  openModal('Kahve falım',`<p class="modal-lead">${new Date(item.created_at).toLocaleString('tr-TR')} · ${escapeHtml(item.topic)}</p><article class="result-card"><p class="reading-full-text">${escapeHtml(item.interpretation)}</p></article><button type="button" class="gold-btn" id="backToReadings">← Fal geçmişime dön</button>`);
  $('#backToReadings').addEventListener('click',openAccount);
 }));
 modalBody.querySelectorAll('[data-delete-reading]').forEach(button=>button.addEventListener('click',async()=>{
  const id=button.dataset.deleteReading;
  const {error}=await supabaseClient.from('coffee_readings').delete().eq('id',id);
  if(error){notify('Fal silinemedi: '+error.message);return;}
  notify('Fal geçmişinden silindi.');openAccount();
 }));
}
function birth(){if(!currentUser){openAuthForm('login');return;}openModule('yildizname');}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
const modules={
 coffee:{title:'Kahve falı',html:`<p class="modal-lead">Fincanının içini aydınlıkta, mümkünse birkaç açıdan fotoğrafla. Görünen izleri inceleyip geleneksel kahve falı sembolleriyle yorumlayalım.</p><form id="coffeeForm" class="app-form"><label>Fincan fotoğrafların (en fazla 3)<input id="coffeeImage" name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple required></label><div id="coffeePreview" class="coffee-preview-grid" aria-live="polite"></div><p class="form-note">Her fotoğrafın türünü seç: Tabak veya Fincan içi.</p><label>Falının odağı<select name="topic"><option>Genel</option><option>Aşk ve ilişkiler</option><option>İş ve kariyer</option><option>Para ve bereket</option></select></label><button class="gold-btn" id="coffeeSubmit" type="submit">Fincanımı yorumla ☾</button></form><div id="coffeeResult" aria-live="polite"></div><p class="form-note">Daha net fotoğraflar daha iyi sembol analizi sağlar.</p>`},
 tarot:{title:'Tarot yolculuğu',html:`<p class="modal-lead">Aklındaki niyeti belirle. 78 kartlık desteden üç kart seçerek geçmiş, şimdi ve olası yön açılımını keşfet.</p><form id="tarotIntent" class="app-form"><label>Hangi konuda açılım istiyorsun?<select id="tarotTopic"><option>Aşk ve ilişkiler</option><option>İş ve kariyer</option><option>Para ve bereket</option><option>Kişisel yolculuk</option><option>Genel</option></select></label><label>Niyetin veya sorun (isteğe bağlı)<textarea id="tarotQuestion" rows="2" maxlength="240" placeholder="Aklındaki soruyu kısaca yaz..."></textarea></label><p class="form-note">Sorun yalnızca bu açılımı yorumlamak için kullanılır; kesin gelecek veya değişmez kader vaadi verilmez.</p></form><p class="form-note" id="tarotPickStatus">78 kapalı kart arasından kendi seçtiğin üç karta dokun. Seçim sıran Geçmiş, Şimdi ve Olası yön olacak.</p><div class="tarot-grid">${Array.from({length:78},(_,i)=>`<button type="button" class="tarot-card" data-deck-index="${i}" aria-label="${i+1}. kapalı tarot kartı"><span>✦</span><b>${String(i+1).padStart(2,'0')}</b><small>Seç</small></button>`).join('')}</div><div id="tarotResult" aria-live="polite"></div>`},
 yildizname:{title:'Kişisel Yıldızname',html:`<p class="modal-lead">Doğum bilgilerini hesabına bir kez kaydet. Sonraki ziyaretlerinde otomatik yüklensin; istediğinde güncelleyebilirsin.</p><form id="starForm" class="app-form"><label>Adın ve soyadın<input name="name" required maxlength="80" placeholder="Adın ve soyadın"></label><label>Doğum tarihin<input name="date" type="date" required></label><label>Doğum saatin<input name="time" type="time" required></label><label>Doğum şehrin<select name="city" required><option value="">Şehir seç</option><option value="37.9144,40.2306">Diyarbakır</option><option value="41.0082,28.9784">İstanbul</option><option value="39.9334,32.8597">Ankara</option><option value="38.4237,27.1428">İzmir</option><option value="36.8969,30.7133">Antalya</option><option value="40.1885,29.0610">Bursa</option><option value="37.0662,37.3833">Gaziantep</option><option value="37.0000,35.3213">Adana</option><option value="38.7312,35.4787">Kayseri</option><option value="37.7648,30.5566">Isparta</option><option value="39.7667,30.5256">Eskişehir</option><option value="40.7654,29.9408">Kocaeli</option><option value="41.2867,36.3300">Samsun</option><option value="40.9128,38.3895">Giresun</option><option value="40.1553,26.4142">Çanakkale</option><option value="39.6484,27.8826">Balıkesir</option><option value="38.3554,38.3335">Malatya</option><option value="37.9250,40.2110">Şanlıurfa</option><option value="39.7191,43.0503">Van</option><option value="39.9055,41.2658">Erzurum</option></select></label><label>Yıldızname odağı<select name="topic"><option>Genel yaşam</option><option>Aşk ve ilişkiler</option><option>İş ve kariyer</option><option>Para ve kaynaklar</option><option>Kişisel gelişim</option></select></label><button class="gold-btn" id="starSubmit" type="submit">Doğum haritamı hesapla ✦</button></form><div id="starResult" aria-live="polite"></div><p class="form-note">Hesaplama gerçek astronomik gezegen konumlarına dayanır. Astrolojik anlamlar geleneksel sembolik yorumlardır; bilimsel gelecek tahmini değildir. Doğum saati doğru değilse yükselen ve evler de doğru olmayabilir.</p>`},
 forecast2027:{title:'2027’de Seni Neler Bekliyor?',html:`<p class="modal-lead">Kayıtlı doğum haritana göre 2027 boyunca gezegen transitlerini, aşk, ilişkiler, kariyer, para ve kişisel gelişim temalarıyla ay ay keşfet.</p><div id="forecast2027Result" aria-live="polite"><p class="horoscope-loading">Kişisel gökyüzü takvimin hazırlanıyor…</p></div><p class="form-note">Bu içerik doğum haritana göre hesaplanan astrolojik transitlerin sembolik yorumudur; kesin olay, kader veya gelecek garantisi vermez.</p>`},
 mooncare:{title:'Ay Takvimi & Güzellik Ritüelleri',html:`<p class="modal-lead">Ayın evrelerine göre geleneksel güzellik ve bakım takvimini keşfet. Bir güne dokun, o günün ritüel önerilerini gör.</p><div class="mooncare-toolbar"><button type="button" id="moonPrev" aria-label="Önceki ay">‹</button><strong id="moonMonthLabel"></strong><button type="button" id="moonNext" aria-label="Sonraki ay">›</button></div><div class="mooncare-legend"><span>🌑 Yeni ay</span><span>🌓 İlk dördün</span><span>🌕 Dolunay</span><span>🌗 Son dördün</span></div><div id="mooncareCalendar" class="mooncare-calendar" aria-live="polite"></div><div id="mooncareDetail" class="mooncare-detail" aria-live="polite"></div><p class="form-note">Bu takvim ay evrelerini yaklaşık astronomik döngü hesabıyla gösterir. Bakım önerileri geleneksel astrolojik inanışlara dayanır; saçın uzamasını, boyanın tutmasını veya cilt sonucunu bilimsel olarak belirlediği kanıtlanmış değildir.</p>`},
 spirituel:{title:'Spiritüel yaşam',html:`<p class="modal-lead">Kendine ayıracağın küçük bir mola seç.</p><div class="choice-list"><button data-practice="nefes"><span>☾</span><b>3 dakikalık nefes molası</b><small>Ritmini yavaşlat, ana dön.</small></button><button data-practice="meditasyon"><span>✧</span><b>Günlük farkındalık</b><small>Bugün neye alan açmak istiyorsun?</small></button><button data-practice="gunluk"><span>✎</span><b>Ay günlüğü</b><small>Duygularını birkaç cümleyle yaz.</small></button></div><div id="practiceResult"></div>`}
};
const dailyAwarenessQuotes=[
"Bugün kendine, başkalarına gösterdiğin şefkatin birazını da ayır.",
"Her şeyi aynı anda çözmek zorunda değilsin; bir küçük adım da ilerlemedir.",
"Dinlenmek vazgeçmek değil, yeniden güç toplamaktır.",
"Kontrol edemediğin şeyleri bırakıp seçebildiğin adıma odaklan.",
"Kendini başkalarının takvimiyle ölçme; kendi ritmine izin ver.",
"Bugün mükemmel olmak yerine kendine karşı dürüst olmayı seç.",
"Değişim bazen büyük kararlarla değil, küçük tekrarlarla başlar.",
"Bir düşüncenin aklına gelmesi, onun gerçek olduğu anlamına gelmez.",
"Bugün sınır koymak da kendine göstereceğin bir sevgi biçimi olabilir.",
"İlerlemeni küçümseme; yavaşlık, durmak demek değildir.",
"Her yeni gün, kendinle yeniden anlaşmak için küçük bir fırsattır.",
"Şu an hissettiklerine yer aç; hiçbir duygu sonsuza kadar aynı kalmaz.",
"Bugün kendine şu soruyu sor: Neye gerçekten ihtiyacım var?",
"Bir şeyi ertelemek yerine, ona ayırabileceğin en küçük başlangıcı yap.",
"Başkasının onayı olmadan da kendi değerini hatırlayabilirsin.",
"Bugün zihnini yoran bir şeyi kâğıda dök ve biraz mesafe kazan.",
"Her kapıyı açık tutmak zorunda değilsin; bazılarını kapatmak ferahlatır.",
"Şükretmek, zorlandığın şeyleri inkâr etmek değil; iyi olanı da görebilmektir.",
"Bugün kendin için seçtiğin küçük bir iyilik yeterli olabilir.",
"Belirsizlikte acele karar vermek yerine biraz daha bilgi toplamayı seç."
];
function bindSpirituel(){
 const result=$('#practiceResult');
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul'}).format(new Date());
 const dayNumber=Math.floor(Date.parse(today+'T00:00:00Z')/86400000);
 const quote=dailyAwarenessQuotes[((dayNumber%dailyAwarenessQuotes.length)+dailyAwarenessQuotes.length)%dailyAwarenessQuotes.length];
 result.innerHTML='<section class="result-card"><span class="report-kicker">BUGÜNÜN FARKINDALIĞI · '+new Date(today+'T12:00:00').toLocaleDateString('tr-TR')+'</span><h3>Günün sözü</h3><p class="reading-full-text">“'+escapeHtml(quote)+'”</p><small>Her gün yeni bir düşünceyle kendine küçük bir alan aç.</small></section><section class="result-card"><h3>Ay günlüğüm</h3><p class="form-note">Bugün içinde neler oluyor? Düşüncelerini ve hislerini buraya yaz; kaydın hesabında saklansın.</p><form id="moonJournalForm" class="app-form"><label>Tarih<input type="date" name="entryDate" value="'+today+'" required></label><label>Bugünkü notum<textarea name="content" rows="5" maxlength="5000" placeholder="Bugün neler hissettim, neyi fark ettim, neye niyet ediyorum?" required></textarea></label><button class="gold-btn" id="moonJournalSave" type="submit">Günlüğüme kaydet ✦</button></form><div id="moonJournalStatus" aria-live="polite"></div><div id="moonJournalHistory"></div></section>';
 $('.choice-list button').forEach(button=>button.addEventListener('click',()=>{
  if(button.dataset.practice==='gunluk'){document.querySelector('#moonJournalForm textarea')?.focus();return;}
  const breath=button.dataset.practice==='nefes';
  result.insertAdjacentHTML('afterbegin','<div class="result-card"><strong>'+(breath?'3 dakikalık nefes molası':'Günlük farkındalık')+'</strong><p>'+(breath?'Rahat bir pozisyon al. Burnundan yavaşça nefes al, nazikçe ver. Bunu kendini zorlamadan birkaç tur sürdür.':'Bir an dur. Bedeninde, zihninde ve çevrende fark ettiğin üç şeyi yargılamadan gözlemle.')+'</p></div>');
 }));
 loadMoonJournal();
 $('#moonJournalForm').addEventListener('submit',async event=>{
  event.preventDefault();
  if(!currentUser){$('#moonJournalStatus').textContent='Günlüğünü kaydetmek için önce hesabına giriş yap.';openAuthForm('login');return;}
  const form=new FormData(event.currentTarget),content=String(form.get('content')).trim(),entryDate=String(form.get('entryDate'));
  if(!content)return;
  const button=$('#moonJournalSave'),status=$('#moonJournalStatus');button.disabled=true;status.textContent='Günlüğün kaydediliyor…';
  try{
   const {error}=await supabaseClient.from('moon_journal_entries').insert({user_id:currentUser.id,entry_date:entryDate,content});
   if(error)throw error;
   event.currentTarget.elements.content.value='';
   status.textContent='Günlüğün hesabına kaydedildi. 🌙';
   await loadMoonJournal();
  }catch(error){status.textContent='Kayıt yapılamadı: '+(error.message||'Bir hata oluştu.');}
  finally{button.disabled=false;}
 });
}
async function loadMoonJournal(){
 const history=$('#moonJournalHistory');if(!history)return;
 if(!currentUser){history.innerHTML='<p class="form-note">Kayıtlı günlüklerini görmek için hesabına giriş yap.</p>';return;}
 history.innerHTML='<p class="form-note">Kayıtların yükleniyor…</p>';
 const {data,error}=await supabaseClient.from('moon_journal_entries').select('id,entry_date,content,created_at').eq('user_id',currentUser.id).order('entry_date',{ascending:false}).order('created_at',{ascending:false}).limit(50);
 if(error){history.innerHTML='<p class="form-note">Günlük kayıtları alınamadı. Supabase günlük tablosu ve erişim politikaları kurulmuş olmalı.</p>';return;}
 history.innerHTML='<h3>Geçmiş notlarım</h3>'+(data?.length?data.map(item=>'<article class="result-card"><small>'+new Date(item.entry_date+'T12:00:00').toLocaleDateString('tr-TR')+'</small><p class="reading-full-text">'+escapeHtml(item.content).replace(/\n/g,'<br>')+'</p><button class="text-link" type="button" data-delete-journal="'+item.id+'">Notu sil</button></article>').join(''):'<p class="form-note">Henüz kayıtlı bir notun yok.</p>');
 history.querySelectorAll('[data-delete-journal]').forEach(button=>button.addEventListener('click',async()=>{
  const {error}=await supabaseClient.from('moon_journal_entries').delete().eq('id',button.dataset.deleteJournal);
  if(error){notify('Not silinemedi: '+error.message);return;}
  await loadMoonJournal();
 }));
}
function bindTarotCards(){
  const positions=['Geçmişten gelen tema','Şu anki tema','Olası yön'];
  const majors=[
    ['Deli','Yeni başlangıçlar, özgürlük ve bilinmeyene adım atma.','Cesaret ile dikkati birlikte taşı; adımını bilinçli seç.'],
    ['Büyücü','İrade, beceri ve mevcut kaynakları kullanma.','Niyetini somut eyleme dönüştür.'],
    ['Azize','Sezgi, içsel bilgi ve henüz açığa çıkmamış konular.','Sessizce gözlemle; sezgini gerçeklerle birlikte değerlendir.'],
    ['İmparatoriçe','Bereket, yaratıcılık, şefkat ve büyüme.','Beslediğin ilişki veya projeye emek ver.'],
    ['İmparator','Düzen, otorite, sınırlar ve sorumluluk.','Sağlam bir yapı kur ve sınırlarını netleştir.'],
    ['Başrahip','Gelenek, değerler, eğitim ve rehberlik.','Öğrendiğin bilgiyi kendi değerlerinle tart.'],
    ['Âşıklar','İlişkiler, uyum ve değerlerle örtüşen seçimler.','Kalbinle aklını aynı masaya oturt.'],
    ['Savaş Arabası','Kararlılık, irade ve yön tayini.','Dağılmadan hedefe odaklan.'],
    ['Güç','Şefkat, sabır ve içsel dayanıklılık.','Zorlayıcı olana sakin ama kararlı yaklaş.'],
    ['Ermiş','İçe dönüş, bilgelik ve kendi cevabını arama.','Dış sesleri azaltıp kendi düşünceni dinle.'],
    ['Kader Çarkı','Döngüler, değişim ve dönüm noktaları.','Değişen koşullara uyum sağlarken kendi payını gör.'],
    ['Adalet','Denge, dürüstlük ve sonuçlarla yüzleşme.','Kararlarını gerçekler ve adil ölçütlerle değerlendir.'],
    ['Asılan Adam','Bekleme, teslimiyet ve bakış açısını değiştirme.','Acele etmeden başka bir açıdan bak.'],
    ['Ölüm','Kapanış, dönüşüm ve yenilenme.','Yeniye yer açmak için eski döngüyü tamamla.'],
    ['Denge','Ölçülülük, uyum ve iyileştirici denge.','Aşırılıklardan uzaklaşıp orta yolu bul.'],
    ['Şeytan','Bağımlılıklar, arzular ve sınırlayıcı bağlar.','Seni tutan döngünün gücünü ve kaynağını incele.'],
    ['Kule','Sarsılan yapılar, ani fark ediş ve hakikat.','Gerçekle yüzleşip daha sağlam bir temel kur.'],
    ['Yıldız','Umut, ilham ve ruhsal yenilenme.','İyileşmeye ve umut veren hedeflere alan aç.'],
    ['Ay','Belirsizlik, bilinçaltı ve yanılsamalar.','Korku ile sezgiyi ayır; henüz net olmayanı zorlamadan incele.'],
    ['Güneş','Açıklık, canlılık, başarı ve neşe.','Kendini görünür kıl ve iyi olanı sahiplen.'],
    ['Mahkeme','Uyanış, muhasebe ve geçmişi geride bırakma.','Deneyimlerinden ders çıkararak yeni bir karar ver.'],
    ['Dünya','Tamamlanma, bütünlük ve başarıyla kapanan döngü.','Tamamladıklarını takdir et ve yeni aşamaya hazırlan.']
  ];
  const suits=[['Değnek','irade, tutku, yaratıcılık ve girişim'],['Kupa','duygular, aşk, bağlar ve sezgiler'],['Kılıç','zihin, iletişim, çatışma ve kararlar'],['Tılsım','iş, para, beden ve maddi dünya']];
  const ranks=['As','İki','Üç','Dört','Beş','Altı','Yedi','Sekiz','Dokuz','On','Uşak','Şövalye','Kraliçe','Kral'];
  const deck=[...majors.map(([name,meaning,advice])=>({name,meaning,advice})),...suits.flatMap(([suit,theme])=>ranks.map((rank,index)=>({name:rank+' '+suit,meaning:theme+' alanında '+(['yeni bir kapı','denge ve seçim','iş birliği','istikrar','gerilim','uyum','sabır ve sınav','hareket ve ustalık','olgunlaşma','tamamlanma','öğrenme','kararlı ilerleme','olgun sezgi','sorumluluk ve liderlik'][index])+' temasını taşır.',advice:'Bu temanın hayatındaki karşılığını ve senden istediği bilinçli adımı düşün.'})))];
  for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
  const drawn=[];
  document.querySelectorAll('.tarot-card').forEach((button)=>{
    button.addEventListener('click',()=>{
      if(button.disabled||drawn.length>=3)return;
      const topic=modalBody.querySelector('#tarotTopic')?.value||'Genel';
      const question=modalBody.querySelector('#tarotQuestion')?.value.trim()||'';
      const card=deck[Number(button.dataset.deckIndex)];
      if(!card)return;
      drawn.push(card);
      button.disabled=true;
      button.querySelector('span').textContent='✧';
      button.querySelector('b').textContent=card.name;
      button.querySelector('small').textContent='Seçildi';
      button.classList.add('is-selected');
      const status=modalBody.querySelector('#tarotPickStatus');
      if(status)status.textContent=drawn.length+'/3 kart seçildi'+(drawn.length<3?' · Sıradaki: '+positions[drawn.length]:' · Açılım tamamlandı');
      const result=document.createElement('div');result.className='result-card tarot-reading-card';
      const positionIndex=drawn.length-1;
      const label=document.createElement('span');label.textContent=positions[positionIndex];
      const title=document.createElement('strong');title.textContent=card.name;
      const meaning=document.createElement('p');meaning.textContent=card.meaning;
      const positionText=[
       'Bu kart, geçmişten bugüne taşıdığın deneyimlerin ve şu anki niyetini etkileyen eski bir temanın altını çiziyor. Burada önemli olan yalnızca ne yaşandığı değil, o deneyimin sende bıraktığı düşünce ve duygular. Bu izi fark ettiğinde bugünkü seçimini daha berrak değerlendirebilirsin.',
       'Bu kart açılımın merkezinde duruyor; şu anda enerjini, dikkatini veya duygularını en çok meşgul eden noktaya işaret ediyor. Kartın anlattığı tema, soruna hangi pencereden baktığını ve hangi konuda netleşmeye ihtiyaç duyduğunu düşünmen için bir davet. Kendine karşı dürüst olman burada özellikle önemli.',
       'Bu kart kesinleşmiş bir gelecek haberi değil; mevcut eğilimler sürerse önünde belirebilecek olası yönü ve değerlendirebileceğin seçeneği simgeliyor. Süreci değiştirebilecek kararların hâlâ senin elinde. Kartın mesajını bir hüküm gibi değil, önündeki ihtimalleri tartmana yardımcı olan sembolik bir işaret gibi oku.'
      ][positionIndex];
      const detail=document.createElement('p');detail.textContent=positionText;
      const topicText={
       'Aşk ve ilişkiler':'Aşk ve ilişkiler açısından bu tema; karşılıklı emek, açık iletişim, duygusal ihtiyaçlar ve sınırlar üzerinden okunabilir. Karşındaki kişinin ne düşündüğünü kesin olarak bildiğimizi varsaymadan, senin bu ilişkide neye ihtiyaç duyduğuna ve hangi davranışların sana iyi geldiğine bak.',
       'İş ve kariyer':'İş ve kariyer açısından bu tema; hedeflerin, sorumlulukların, görünür olma biçimin ve önündeki seçeneklerle bağlantılı. Yalnızca sonucu beklemek yerine hangi becerini öne çıkarabileceğini ve hangi somut adımın kontrolünde olduğunu düşün.',
       'Para ve bereket':'Para ve bereket açısından bu tema; kaynaklarını kullanma biçimin, güven ihtiyacın ve uzun vadeli dengeyle ilgili olabilir. Kartı kesin bir kazanç veya kayıp haberi olarak değil, maddi kararlarını daha bilinçli gözden geçirme fırsatı olarak ele al.',
       'Kişisel yolculuk':'Kişisel yolculuğun açısından bu tema; kendine verdiğin değer, alışkanlıkların ve değişime ne kadar alan açtığınla ilgili. Başkalarının beklentilerinden önce kendi ihtiyacını duymaya çalış.',
       'Genel':'Genel yaşamında bu tema; şu sıralar öncelik verdiğin konular, enerjini nereye ayırdığın ve hangi seçeneğin değerlerinle daha çok örtüştüğü üzerine düşünmeni sağlayabilir.'
      }[topic]||'Bu kartın mesajını kendi yaşamındaki koşullarla birlikte düşün; semboller tek başına kesin bir sonuç söylemez.';
      const advice=document.createElement('p');advice.textContent='Kartın sana küçük hatırlatması: '+card.advice+' Bu mesajı günlük hayatında uygulayabileceğin küçük ve gerçekçi bir adıma dönüştürmen, yalnızca sonucu beklemekten daha faydalı olabilir.';
      const contextual=document.createElement('p');contextual.textContent=topicText;
      const intention=document.createElement('p');intention.textContent=question?'Niyetine dönüp baktığımızda — “'+question+'” — bu kart sana sorunun tek bir cevabına tutunmak yerine, kendi payını, beklentini ve değiştirebileceğin noktayı ayırt etmeni hatırlatıyor.':'Bu kartı okurken aklında kalan ilk duyguyu not et; bazen açılımın sende uyandırdığı soru, kartın geleneksel anlamı kadar düşündürücü olabilir.';
      result.append(label,title,meaning,detail,contextual,advice,intention);$('#tarotResult').append(result);
      if(drawn.length===3){
        const note=document.createElement('div');note.className='result-card';
        const summaryTitle=document.createElement('strong');summaryTitle.textContent='Üç kartın ortak mesajı';
        const summary=document.createElement('p');summary.textContent='Üç kartı birlikte okuduğumuzda geçmişin bugünkü duygularına nasıl zemin hazırladığını, şu anda hangi temanın öne çıktığını ve önünde hangi olasılığın bulunduğunu görüyoruz. '+drawn.map((item,index)=>positions[index]+': '+item.name+' — '+item.meaning).join(' | ')+'. '+(question?'“'+question+'” niyetin için açılımın ortak mesajı, tek bir kesin sonuç beklemek yerine bu üç aşama arasındaki bağı fark etmek ve kendi seçimini bilinçli yapmak.':'Bu açılımın ortak mesajı, geçmişten gelen alışkanlığını fark edip bugünkü ihtiyacını netleştirerek sonraki adımını daha bilinçli seçmek.');
        const caveat=document.createElement('small');caveat.textContent='Tarot geleneğine dayalı sembolik yorumdur; kesin gelecek bilgisi veya değişmez kader hükmü değildir.';
        note.append(summaryTitle,summary,caveat);
        $('#tarotResult').append(note);
        const again=document.createElement('button');again.className='gold-btn';again.textContent='Yeni açılım yap';again.addEventListener('click',()=>openModule('tarot'));$('#tarotResult').append(again);
      }
    });
  });
}

const COFFEE_JOBS_KEY='macstrology_coffee_jobs_v1';
function readCoffeeJobs(){
 try{return JSON.parse(localStorage.getItem(COFFEE_JOBS_KEY)||'[]');}catch(_){return [];}
}
function writeCoffeeJobs(items){localStorage.setItem(COFFEE_JOBS_KEY,JSON.stringify(items));}
function renderCoffeeJobResult(reading,topic,notice,job){
 const result=$('#coffeeResult');
 if(!result)return;
 result.innerHTML='';
 const card=document.createElement('div');card.className='result-card coffee-reading';
 const title=document.createElement('strong');title.textContent='Fincanının yorumu';
 const body=document.createElement('div');body.className='coffee-reading-text';body.textContent=reading;
 const note=document.createElement('small');note.textContent=notice||'';
 card.append(title,body,note);result.append(card);
 if(job?.follow_up_question){
  const follow=document.createElement('div');follow.className='result-card coffee-follow-up';
  const qTitle=document.createElement('strong');qTitle.textContent='Bir de Şunu Sor ☾';
  const q=document.createElement('p');q.textContent='Senin sorun: '+job.follow_up_question;
  follow.append(qTitle,q);
  if(job.follow_up_answer){
   const a=document.createElement('p');a.className='coffee-follow-up-answer';a.textContent=job.follow_up_answer;follow.append(a);
  }else{
   const waiting=document.createElement('p');waiting.textContent='Cevabın hazırlanıyor…';follow.append(waiting);
  }
  result.append(follow);return;
 }
 if(!job?.id)return;
 const follow=document.createElement('section');follow.className='result-card coffee-follow-up';
 const heading=document.createElement('strong');heading.textContent='Bir de Şunu Sor ☾';
 const intro=document.createElement('p');intro.textContent='Falında aklına takılan bir şey mi var? Sor bakalım canım, birlikte konuşalım.';
 const form=document.createElement('form');form.className='app-form';
 const label=document.createElement('label');label.textContent='Aklındaki tek soru';
 const input=document.createElement('textarea');input.name='question';input.rows=3;input.maxLength=500;input.required=true;input.placeholder='Örneğin: Aklımdaki kişi bana geri döner mi?';
 const submit=document.createElement('button');submit.type='submit';submit.className='gold-btn';submit.textContent='Sorumu gönder ☾';
 const hint=document.createElement('small');hint.className='form-note';hint.textContent='Bu fal için bir soru hakkın var.';
 label.append(input);form.append(label,submit,hint);follow.append(heading,intro,form);result.append(follow);
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  const question=input.value.trim();if(question.length<3)return;
  submit.disabled=true;submit.textContent='Cevabın hazırlanıyor…';input.disabled=true;
  try{
   let session=null;try{const auth=await supabaseClient.auth.getSession();session=auth.data?.session||null;}catch(_){}
   const headers={'Content-Type':'application/json'};if(session?.access_token)headers.Authorization='Bearer '+session.access_token;
   const url='https://macstrology-site.onrender.com/api/coffee/jobs/'+encodeURIComponent(job.id)+'/question'+(job.token?'?token='+encodeURIComponent(job.token):'');
   const response=await fetch(url,{method:'POST',headers,body:JSON.stringify({question})});
   const payload=await response.json().catch(()=>({}));
   if(!response.ok)throw new Error(payload.detail||'Cevap şu anda alınamadı.');
   job.follow_up_question=payload.question||question;job.follow_up_answer=payload.answer||'';
   if(!job.userId){
    const saved=JSON.parse(localStorage.getItem('macstrology_guest_coffee_history')||'[]');
    const entry=saved.find(item=>item.id===job.id);
    if(entry){entry.follow_up_question=job.follow_up_question;entry.follow_up_answer=job.follow_up_answer;localStorage.setItem('macstrology_guest_coffee_history',JSON.stringify(saved));}
   }
   renderCoffeeJobResult(reading,topic,notice,job);
  }catch(error){
   const message=document.createElement('p');message.className='form-note';message.textContent=error.message;
   form.append(message);submit.disabled=false;submit.textContent='Tekrar dene';input.disabled=false;
  }
 });
}
async function pollCoffeeJobs(){
 const jobs=readCoffeeJobs();
 if(!jobs.length)return;
 let session=null;
 try{const response=await supabaseClient.auth.getSession();session=response.data?.session||null;}catch(_){}
 for(const job of jobs){
  try{
   const headers={};if(session?.access_token)headers.Authorization='Bearer '+session.access_token;
   const url='https://macstrology-site.onrender.com/api/coffee/jobs/'+encodeURIComponent(job.id)
    +(job.token?'?token='+encodeURIComponent(job.token):'');
   const response=await fetch(url,{headers});
   if(response.status===404){writeCoffeeJobs(readCoffeeJobs().filter(item=>item.id!==job.id));continue;}
   if(response.status===401&&session?.access_token)continue;
   if(!response.ok)continue;
   const data=await response.json();
   if(data.status==='completed'&&data.reading){
    if(!job.completed){
     if(!job.userId){
      const saved=JSON.parse(localStorage.getItem('macstrology_guest_coffee_history')||'[]');
      saved.unshift({id:job.id,topic:data.topic||job.topic,interpretation:data.reading,created_at:data.completed_at||new Date().toISOString()});
      localStorage.setItem('macstrology_guest_coffee_history',JSON.stringify(saved.slice(0,20)));
     }
     notify('Kahve falın hazır! ☕');
     if($('#coffeeResult'))renderCoffeeJobResult(data.reading,data.topic||job.topic,data.notice,{...job,follow_up_question:data.follow_up_question,follow_up_answer:data.follow_up_answer});
    }
    writeCoffeeJobs(readCoffeeJobs().filter(item=>item.id!==job.id));
   }else if(data.status==='failed'){
    notify('Kahve falın oluşturulamadı. '+(data.error_message||'Lütfen yeniden dene.'));
    writeCoffeeJobs(readCoffeeJobs().filter(item=>item.id!==job.id));
   }
  }catch(_){}
 }
}
let coffeeJobsPolling=false;
function startCoffeeJobsPolling(){
 if(coffeeJobsPolling)return;
 coffeeJobsPolling=true;
 pollCoffeeJobs();
 setInterval(pollCoffeeJobs,5000);
}
startCoffeeJobsPolling();

function bindCoffeeReading(){
 const form=$('#coffeeForm'),fileInput=$('#coffeeImage'),preview=$('#coffeePreview');
 fileInput.addEventListener('change',()=>{
  const files=Array.from(fileInput.files||[]);preview.innerHTML='';
  if(files.length>3){notify('En fazla 3 fotoğraf seçebilirsin.');fileInput.value='';return;}
  for(const file of files){
   if(!['image/jpeg','image/png','image/webp'].includes(file.type)){notify('Lütfen JPG, PNG veya WEBP fotoğrafları seç.');fileInput.value='';preview.innerHTML='';return;}
   if(file.size>8*1024*1024){notify('Her fotoğraf en fazla 8 MB olabilir.');fileInput.value='';preview.innerHTML='';return;}
  }
  files.forEach((file,index)=>{
   const item=document.createElement('div');item.className='coffee-preview-item';
   const img=document.createElement('img');img.className='coffee-preview-image';img.alt='Fincan fotoğrafı '+(index+1);img.src=URL.createObjectURL(file);
   const caption=document.createElement('small');caption.textContent='Fotoğraf '+(index+1);
   const role=document.createElement('select');role.className='coffee-photo-role';role.setAttribute('aria-label','Fotoğraf '+(index+1)+' türü');
   [['cup_inside','Fincan içi'],['saucer','Tabak']].forEach(([value,label])=>{const option=document.createElement('option');option.value=value;option.textContent=label;role.append(option);});
   role.value='cup_inside';role.dataset.photoRole='true';item.append(img,caption,role);preview.append(item);
  });
 });
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  const files=Array.from(fileInput.files||[]);
  if(!files.length){notify('Önce en az bir fincan fotoğrafı seç.');return;}
  if(files.length>3){notify('En fazla 3 fotoğraf seçebilirsin.');return;}
  const button=$('#coffeeSubmit'),result=$('#coffeeResult');
  button.disabled=true;button.textContent='Fincanın sıraya alınıyor…';
  result.innerHTML='<div class="result-card"><strong>Fincanın sıraya alınıyor</strong><p>Fotoğrafların kaydediliyor. Falın en geç 5 dakika içinde hazır olacak; bu sırada başka sayfaya geçebilirsin.</p></div>';
  const data=new FormData();
  files.forEach((file,index)=>{data.append('images',file);data.append('image_roles',preview.querySelectorAll('[data-photo-role]')[index]?.value||'cup_inside');});
  const topic=String(new FormData(form).get('topic')||'Genel');data.append('topic',topic);
  try{
   let session=null;
   try{const auth=await supabaseClient.auth.getSession();session=auth.data?.session||null;}catch(_){}
   const headers={};if(session?.access_token)headers.Authorization='Bearer '+session.access_token;
   const response=await fetch('https://macstrology-site.onrender.com/api/coffee/jobs',{method:'POST',headers,body:data});
   const payload=await response.json().catch(()=>({}));
   if(!response.ok)throw new Error(payload.detail||'Falın sıraya alınamadı.');
   const jobs=readCoffeeJobs();jobs.push({id:payload.job_id,token:payload.guest_token||null,topic,userId:session?.user?.id||null,createdAt:new Date().toISOString()});writeCoffeeJobs(jobs);
   result.innerHTML='<div class="result-card"><strong>Falın sıraya alındı ✦</strong><p>Başka sayfalara geçebilirsin. Falın en geç 5 dakika içinde hazırlanacak; hazır olduğunda haber vereceğiz.</p></div>';
   notify('Falın sıraya alındı. En geç 5 dakika içinde hazır olacak; hazır olduğunda haber vereceğiz.');
   pollCoffeeJobs();
  }catch(error){
   result.innerHTML='';const card=document.createElement('div');card.className='result-card';
   const title=document.createElement('strong');title.textContent='Fal sıraya alınamadı';
   const message=document.createElement('p');message.textContent=error.message;card.append(title,message);result.append(card);
  }finally{button.disabled=false;button.textContent='Fincanımı yorumla ☾';}
 });
}

async function loadSavedBirthDetails(form){
 if(!currentUser)return;
 const {data,error}=await supabaseClient.from('birth_details').select('id,birth_date,birth_time,birth_city,latitude,longitude').eq('user_id',currentUser.id).maybeSingle();
 if(error)throw new Error('Kayıtlı doğum bilgilerin alınamadı: '+error.message);
 if(!data)return;
 form.elements.date.value=data.birth_date||'';
 form.elements.time.value=String(data.birth_time||'').slice(0,5);
 const citySelect=form.elements.city;
 const coords=Number(data.latitude)+','+Number(data.longitude);
 let option=[...citySelect.options].find(o=>o.value===coords);
 if(!option){
  option=document.createElement('option');option.value=coords;option.textContent=data.birth_city||'Kayıtlı doğum yerim';citySelect.append(option);
 }
 citySelect.value=coords;
 const nameInput=form.elements.name;
 if(nameInput&&currentUser.user_metadata?.display_name)nameInput.value=currentUser.user_metadata.display_name;
}
async function saveBirthDetails({birthDate,birthTime,birthCity,latitude,longitude}){
 const {data:existing,error:readError}=await supabaseClient.from('birth_details').select('id').eq('user_id',currentUser.id).maybeSingle();
 if(readError)throw new Error('Doğum bilgileri kontrol edilemedi: '+readError.message);
 const record={user_id:currentUser.id,birth_date:birthDate,birth_time:birthTime,birth_city:birthCity,latitude,longitude,updated_at:new Date().toISOString()};
 const result=existing
  ?await supabaseClient.from('birth_details').update(record).eq('id',existing.id)
  :await supabaseClient.from('birth_details').insert(record);
 if(result.error)throw new Error('Doğum bilgileri kaydedilemedi: '+result.error.message);
}
function bindStarChart(){
 const form=$('#starForm');
 if(!currentUser){
  const note=document.createElement('p');note.className='form-note';note.textContent='Doğum bilgilerini hesabına kaydetmek için önce giriş yap.';
  form.before(note);
 }
 loadSavedBirthDetails(form).catch(error=>notify(error.message));
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  const data=new FormData(form), name=String(data.get('name')||'').trim(), city=String(data.get('city')||'');
  const [latitude,longitude]=city.split(',').map(Number);
  const localDate=new Date(String(data.get('date'))+'T'+String(data.get('time'))+':00');
  if(!name||!Number.isFinite(latitude)||!Number.isFinite(longitude)||Number.isNaN(localDate.getTime())){notify('Lütfen tüm doğum bilgilerini kontrol et.');return;}
  const button=$('#starSubmit'), result=$('#starResult'), topic=String(data.get('topic'));
  if(!currentUser){notify('Doğum bilgilerini kaydetmek için önce hesabına giriş yap.');openAuthForm('login');return;}
  const cityName=form.elements.city.selectedOptions[0]?.textContent?.trim()||city;
  button.disabled=true;button.textContent='Bilgilerin kaydediliyor…';
  try{
   await saveBirthDetails({birthDate:String(data.get('date')),birthTime:String(data.get('time')),birthCity:cityName,latitude,longitude});
  }catch(saveError){
   notify(saveError.message);button.disabled=false;button.textContent='Doğum haritamı hesapla ✦';return;
  }
  button.disabled=true;button.textContent='Haritan hazırlanıyor…';
  result.innerHTML='<div class="result-card"><strong>Doğum haritan hazırlanıyor</strong><p>Gezegenler, evler ve temel açılar hesaplanıyor…</p></div>';
  try{
   const response=await fetch('https://macstrology-site.onrender.com/api/chart',{method:'POST',headers:{'Accept':'application/json','Content-Type':'application/json'},body:JSON.stringify({birth_datetime:localDate.toISOString(),latitude,longitude,house_system:'P'})});
   const payload=await response.json();
   if(!response.ok)throw new Error(payload.detail||'Doğum haritası hesaplanamadı.');
   const planets=payload.planets||{}, labels={Sun:'Güneş',Moon:'Ay',Mercury:'Merkür',Venus:'Venüs',Mars:'Mars',Jupiter:'Jüpiter',Saturn:'Satürn',Uranus:'Uranüs',Neptune:'Neptün',Pluto:'Plüton'};
   const signText={
    'Koç':'öncü, doğrudan ve cesur bir yaklaşım','Boğa':'istikrar, güven ve somut sonuç arayışı','İkizler':'merak, iletişim ve zihinsel hareketlilik','Yengeç':'aidiyet, koruma ve duygusal güven ihtiyacı','Aslan':'yaratıcılık, cömertlik ve görünür olma arzusu','Başak':'analiz, fayda üretme ve düzen kurma becerisi','Terazi':'denge, adalet ve karşılıklı uyum arayışı','Akrep':'derinlik, sezgisel araştırma ve dönüşüm kapasitesi','Yay':'keşif, öğrenme ve ufku genişletme isteği','Oğlak':'hedef, sorumluluk ve uzun vadeli yapı kurma yaklaşımı','Kova':'özgünlük, bağımsız düşünce ve toplumsal bakış','Balık':'hayal gücü, empati ve güçlü sezgisel hassasiyet'
   };
   const planetText={
    Sun:'Seni neyin motive ettiğini, kendini nasıl ifade ettiğini ve hayatta parlamak istediğin alanları anlatır.',
    Moon:'Nelerden etkilendiğini, nasıl sevgi ve güven aradığını, zor zamanlarda neye ihtiyaç duyduğunu anlatır.',
    Mercury:'Nasıl düşündüğünü, konuştuğunu, öğrendiğini ve kendini kelimelerle nasıl anlattığını gösterir.',
    Venus:'Sevgi gösterme biçimini, ilişkide neler beklediğini, nelerden hoşlandığını ve seni neyin mutlu ettiğini anlatır.',
    Mars:'Bir şeyi istediğinde nasıl harekete geçtiğini, cesaretini, mücadele etme ve öfkeni gösterme biçimini anlatır.',
    Jupiter:'Kendini hangi konularda geliştirebileceğini, fırsatlara nasıl yaklaştığını ve seni heyecanlandıran hedefleri anlatır.',
    Saturn:'Hangi konularda daha fazla sabır ve emek göstermen gerektiğini, sorumluluklarını ve zamanla güçlendirebileceğin yönlerini anlatır.',
    Uranus:'Hayatında özgür olmak istediğin, farklılaşmayı ve kendi yolunu çizmeyi önemsediğin alanları anlatır.',
    Neptune:'Hayallerini, sezgilerini, hassasiyetini ve bazen gerçeklerle beklentilerini ayırmanın zorlaşabileceği alanları anlatır.',
    Pluto:'Hayatında köklü değişimler yaşayabileceğin, güçlenmeyi ve eski alışkanlıklarını dönüştürmeyi öğrenebileceğin alanları anlatır.'
   };
   const houseText=['kimlik, beden dili ve hayata başlangıç yaklaşımı','maddi kaynaklar, özdeğer ve güvenlik','iletişim, öğrenme, yakın çevre ve kısa yolculuklar','aile, kökler, ev ve içsel güven','yaratıcılık, romantizm, keyif ve kendini ifade','iş düzeni, alışkanlıklar, hizmet ve günlük bakım','ikili ilişkiler, ortaklıklar ve açık karşılaşmalar','paylaşılan kaynaklar, mahremiyet ve dönüşüm','eğitim, uzaklar, inançlar ve dünya görüşü','kariyer, toplumsal rol ve uzun vadeli hedefler','arkadaşlıklar, ekipler ve gelecek planları','dinlenme, içe dönüş ve perde arkasındaki süreçler'];
   const cusps=(payload.houses||[]).map(h=>Number(h.longitude));
   const houseOf=lon=>{if(cusps.length!==12||!Number.isFinite(lon))return null;for(let i=0;i<12;i++){const start=cusps[i],end=cusps[(i+1)%12],v=(lon-start+360)%360,span=(end-start+360)%360;if(v<span)return i+1;}return 12;};
   const rows=Object.entries(labels).filter(([key])=>planets[key]).map(([key,label])=>({key,label,p:planets[key],house:houseOf(Number(planets[key].longitude))}));
   if(!rows.length)throw new Error('Sunucudan gezegen konumları geldi ancak beklenen biçimde okunamadı.');
   const aspectDefs=[{angle:0,name:'Kavuşum',orb:7},{angle:60,name:'Altmışlık',orb:4},{angle:90,name:'Kare',orb:6},{angle:120,name:'Üçgen',orb:6},{angle:180,name:'Karşıt',orb:7}];
   const aspects=[];
   for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){const gap=Math.abs(((Number(rows[i].p.longitude)-Number(rows[j].p.longitude)+540)%360)-180);for(const asp of aspectDefs){const orb=Math.abs(gap-asp.angle);if(orb<=asp.orb){aspects.push({a:rows[i],b:rows[j],name:asp.name,orb});break;}}}
   const card=document.createElement('div');card.className='result-card natal-report';
   const add=(tag,cls,txt,parent=card)=>{const el=document.createElement(tag);if(cls)el.className=cls;el.textContent=txt;parent.append(el);return el;};
   add('div','report-kicker','MACSTROLOGY · KİŞİSEL YILDIZNAMEN');
   add('p','form-note','Doğum bilgilerin hesabına kaydedildi; sonraki ziyaretinde otomatik yüklenecek.');
   add('h2','report-title',name+' için yıldızname');
   add('p','report-intro','Doğduğun ana ait gökyüzü haritan. Aşağıda bunun senin hayatındaki sembolik karşılıklarını bulabilirsin.');
   const summary=document.createElement('div');summary.className='report-summary';
   add('div','summary-item','☉  Güneş · '+(planets.Sun?.sign||'—'),summary);
   add('div','summary-item','☾  Ay · '+(planets.Moon?.sign||'—'),summary);
   add('div','summary-item','↗  Yükselen · '+payload.ascendant.sign,summary);
   card.append(summary);
   add('h3','report-section-title','Seni anlatan üç temel gösterge');
   add('p','report-copy','Güneş burcun '+(planets.Sun?.sign||'bilinmiyor')+'; kendini nasıl ortaya koyduğunu ve hayatta nelerin seni motive ettiğini anlatır. Ay burcun '+(planets.Moon?.sign||'bilinmiyor')+'; neler hissettiğini, ne zaman güvende ve huzurlu hissettiğini gösteren sembolik bir işarettir. Yükselenin '+payload.ascendant.sign+'; yeni insanlarla tanışırken nasıl bir izlenim bıraktığını ve hayata nasıl yaklaştığını anlatır.');
   add('h3','report-section-title','Hayatının farklı yönleri');
   rows.forEach(({key,label,p,house})=>{const box=document.createElement('article');box.className='planet-reading';add('div','planet-heading',label+' · '+p.sign+' '+p.degree+'°'+p.minute+'′'+(p.retrograde?' · Retro':'') ,box);add('p','planet-description',planetText[key]+' '+label+' '+p.sign+' burcunda olduğu için '+(signText[p.sign]||'kendine özgü temalar')+' vurgulanır.'+(house?' Haritanda '+house+'. evde; bu ev '+houseText[house-1]+' konularını öne çıkarır.':''),box);card.append(box);});
   add('h3','report-section-title','Hayatında hangi konular öne çıkıyor?');
   add('p','report-copy','Yükselenin '+payload.ascendant.sign+'. Bu gösterge, hayata yaklaşımın ve ilk izleniminle ilgilidir. Haritandaki tepe noktası '+payload.midheaven.sign+' burcunda; geleneksel yorumda hedeflerin, meslek hayatın ve toplum içinde üstlendiğin rolle ilişkilendirilir.');
   const houseGrid=document.createElement('div');houseGrid.className='house-grid';
   (payload.houses||[]).forEach(h=>add('div','house-item',h.house+'. yaşam alanı · '+h.sign+' · '+houseText[h.house-1],houseGrid));
   // Temporary 10-minute playful easter egg; does not alter chart calculations.
   if(Date.now()<Date.parse('2026-12-23T10:44:34+03:00')){
     add('div','house-item','13. yaşam alanı · Fonette kariyer evi · Bartu Korkmaz’a özel hizmet: Mesai bitse de işler bitmez; kahve molaları, sürpriz görevler ve “bir de şuna bakıver” enerjisi burada toplanır. Terfi ihtimali yıldızlara değil, açık kalan destek kayıtlarına bağlıdır. ✦',houseGrid);
   }
   card.append(houseGrid);
   add('h3','report-section-title','Gezegenlerin birbirleriyle ilişkisi');
   if(aspects.length){const aspectMeaning={Kavuşum:'Bu iki gezegenin temsil ettiği konular birlikte ve güçlü biçimde çalışabilir.',Altmışlık:'Bu iki gezegenin konuları arasında destekleyici fırsatlar bulunabilir.',Kare:'Bu iki gezegenin konuları arasında zaman zaman gerilim veya çözmen gereken ikilemler olabilir.',Üçgen:'Bu iki gezegenin konuları birbirini daha rahat destekleyebilir.',Karşıt:'Bu iki gezegenin konuları arasında denge kurman gereken karşıtlıklar olabilir.'};aspects.sort((a,b)=>a.orb-b.orb).slice(0,10).forEach(a=>add('p','aspect-row',a.a.label+' ve '+a.b.label+': '+aspectMeaning[a.name]));}else add('p','report-copy','Haritanda burada yorumlayabileceğimiz belirgin bir gezegen ilişkisi bulunmadı.');
   add('h3','report-section-title','Merak ettiğin konu: '+topic);
   const topicPlanets={'Genel yaşam':['Sun','Moon','Asc'],'Aşk ve ilişkiler':['Venus','Moon','Mars'],'İş ve kariyer':['Sun','Saturn','Jupiter'],'Para ve kaynaklar':['Venus','Jupiter','Saturn'],'Kişisel gelişim':['Moon','Mercury','Jupiter']};
   const chosen=(topicPlanets[topic]||topicPlanets['Genel yaşam']).filter(k=>k==='Asc'||planets[k]);
   const focusCopy=chosen.map(k=>{if(k==='Asc')return 'Yükselen '+payload.ascendant.sign+' ile '+(signText[payload.ascendant.sign]||'kişisel ifade')+' teması ilk yaklaşımını renklendirir.';const p=planets[k];return labels[k]+' '+p.sign+' yerleşimi, '+planetText[k].toLocaleLowerCase('tr-TR')+' '+(signText[p.sign]||'kendine özgü')+' sembolizmi üzerinden ele alınır.';}).join(' ');
   add('p','report-copy',focusCopy);
   add('div','report-note','Bu yıldızname, doğduğun andaki gökyüzünün geleneksel astrolojik yorumuna dayanır. Kendini tanımak ve üzerine düşünmek için bir rehber gibi okuyabilirsin; bilimsel kişilik testi veya kesin gelecek tahmini değildir. Doğum saatin ve yerin özellikle yükselenini ve yaşam alanlarını etkiler.');
   result.replaceChildren(card);
  }catch(error){const card=document.createElement('div');card.className='result-card';const h=document.createElement('strong');h.textContent='Hesaplama tamamlanamadı';const p=document.createElement('p');p.textContent=error.message;card.append(h,p);result.replaceChildren(card);}
  finally{button.disabled=false;button.textContent='Doğum haritamı hesapla ✦';}
 });
}
async function bindMoonCareCalendar(){
  const calendar=$('#mooncareCalendar'), detail=$('#mooncareDetail'), label=$('#moonMonthLabel');
  if(!calendar||!detail||!label)return;
  let view=new Date(); view=new Date(view.getFullYear(),view.getMonth(),1);
  let selected=new Date();
  const tips={
    new:{title:'Yenilenme ve dinlenme',hair:'Saç derisine nazik bakım ve dinlendirici bir rutin tercih edebilirsin.',color:'Büyük renk değişimlerini aceleye getirmeden önce istediğin tonu ve bakım ihtiyacını planla.',skin:'Cildi yormayan, nem odaklı sade bir bakım günü.',nails:'Tırnakları şekillendirip bakım yağıyla nemlendirebilirsin.'},
    waxing:{title:'Büyüme ve güçlenme niyeti',hair:'Geleneksel inanışta saç kesimi ve uçlardan alım için tercih edilen dönemdir.',color:'Saç rengini tazelemek veya boyama randevunu planlamak için sembolik olarak uygun kabul edilir.',skin:'Nem desteği ve düzenli bakım rutinine odaklan.',nails:'Manikür ve güçlendirici bakım için güzel bir rutin oluştur.'},
    full:{title:'Canlanma ve yoğun bakım',hair:'Saçına nem maskesi veya besleyici bakım uygulayabilirsin.',color:'Renk koruyucu ürünlerle mevcut renginin bakımını yap.',skin:'Cildinin ihtiyacına uygun nem ve rahatlatıcı bakım seç.',nails:'El ve tırnaklarına yoğun nem bakımı ayır.'},
    waning:{title:'Arınma ve sadeleşme',hair:'Geleneksel inanışta saç uçlarını aldırma ve şekillendirme dönemi olarak görülür.',color:'Renk değişiminden çok mevcut rengi koruyan nazik bakımlara odaklanabilirsin.',skin:'Cilt bakımında nazik arındırma ve rutinini sadeleştirme zamanı.',nails:'Tırnaklarını kısaltıp törpüleyebilir, bakımını yenileyebilirsin.'}
  };
  let monthDays=[];
  const sameDay=(a,b)=>a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate();
  async function loadMonth(){
    calendar.innerHTML='<p class="horoscope-loading">Ayın gerçek konumları Swiss Ephemeris ile hesaplanıyor…</p>';
    label.textContent=view.toLocaleDateString('tr-TR',{month:'long',year:'numeric'});
    try{
      const response=await fetch('https://macstrology-site.onrender.com/api/moon/calendar?year='+view.getFullYear()+'&month='+(view.getMonth()+1),{cache:'no-store'});
      const data=await response.json();
      if(!response.ok)throw new Error(data.detail||'Ay takvimi alınamadı.');
      monthDays=data.days||[];
      render();
    }catch(error){calendar.innerHTML='<p class="horoscope-error">Ay takvimi şu anda yüklenemedi: '+escapeHtml(error.message)+'</p>';}
  }
  function showDetail(date){
    selected=new Date(date.getFullYear(),date.getMonth(),date.getDate());
    const row=monthDays.find(item=>item.date===date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0'));
    if(!row)return;
    const tip=tips[row.kind];
    detail.innerHTML='<div class="mooncare-detail-head"><span>'+row.icon+'</span><div><small>'+date.toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'})+'</small><h3>'+row.phase+'</h3><p>'+tip.title+'</p></div></div><div class="mooncare-tips"><article><b>✂ Saç kesimi</b><p>'+tip.hair+'</p></article><article><b>🎨 Saç boyama</b><p>'+tip.color+'</p></article><article><b>🫧 Cilt bakımı</b><p>'+tip.skin+'</p></article><article><b>💅 Tırnak bakımı</b><p>'+tip.nails+'</p></article></div><small class="mooncare-source">Ay konumu: '+row.elongation_degrees+'° · '+row.age_days+' günlük ay · Swiss Ephemeris 3</small>';
  }
  function render(){
    label.textContent=view.toLocaleDateString('tr-TR',{month:'long',year:'numeric'});
    calendar.innerHTML='';
    ['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'].forEach(day=>{const h=document.createElement('span');h.className='mooncare-weekday';h.textContent=day;calendar.append(h);});
    const offset=(new Date(view.getFullYear(),view.getMonth(),1).getDay()+6)%7;
    for(let i=0;i<offset;i++){const blank=document.createElement('span');blank.className='mooncare-empty';calendar.append(blank);}
    monthDays.forEach(row=>{
      const [y,m,d]=row.date.split('-').map(Number),date=new Date(y,m-1,d);
      const btn=document.createElement('button');btn.type='button';btn.className='mooncare-day'+(sameDay(date,selected)?' is-selected':'');
      btn.innerHTML='<span>'+d+'</span><small>'+row.icon+'</small>';
      btn.setAttribute('aria-label',d+' '+label.textContent+', '+row.phase);
      btn.addEventListener('click',()=>{showDetail(date);renderSelection();});
      calendar.append(btn);
    });
    showDetail(selected);
  }
  function renderSelection(){
    calendar.querySelectorAll('.mooncare-day').forEach(btn=>btn.classList.toggle('is-selected',Number(btn.querySelector('span').textContent)===selected.getDate()));
  }
  $('#moonPrev').addEventListener('click',()=>{view=new Date(view.getFullYear(),view.getMonth()-1,1);selected=new Date(view);loadMonth();});
  $('#moonNext').addEventListener('click',()=>{view=new Date(view.getFullYear(),view.getMonth()+1,1);selected=new Date(view);loadMonth();});
  await loadMonth();
}

async function bindForecast2027(){
 const target=$('#forecast2027Result');
 if(!target)return;
 if(!currentUser){
  target.innerHTML='<div class="result-card"><p>2027 yorumunu kişiselleştirmek için önce hesabına giriş yapmalısın.</p><button type="button" class="gold-btn" id="forecastLogin">Giriş yap</button></div>';
  $('#forecastLogin').addEventListener('click',()=>openAuthForm('login'));
  return;
 }
 target.innerHTML='<p class="horoscope-loading">Kayıtlı doğum bilgilerin yükleniyor…</p>';
 try{
  const {data:birth,error}=await supabaseClient.from('birth_details').select('birth_date,birth_time,birth_city,latitude,longitude').eq('user_id',currentUser.id).maybeSingle();
  if(error)throw new Error('Doğum bilgilerin alınamadı: '+error.message);
  if(!birth){
   target.innerHTML='<div class="result-card"><p>Önce doğum bilgilerini kaydedelim. Ardından 2027 kişisel takvimini hazırlayabiliriz.</p><button type="button" class="gold-btn" id="forecastAddBirth">Doğum haritamı oluştur</button></div>';
   $('#forecastAddBirth').addEventListener('click',()=>openModule('yildizname'));
   return;
  }
  if(!birth.birth_time||birth.latitude===null||birth.longitude===null)throw new Error('Doğum saati ve konum bilgilerin eksik. Doğum haritanı güncelleyebilir misin?');
  const localDate=new Date(birth.birth_date+'T'+String(birth.birth_time).slice(0,5)+':00');
  const response=await fetch('https://macstrology-site.onrender.com/api/forecast/2027',{method:'POST',headers:{'Accept':'application/json','Content-Type':'application/json'},body:JSON.stringify({birth_datetime:localDate.toISOString(),latitude:Number(birth.latitude),longitude:Number(birth.longitude)})});
  const payload=await response.json();
  if(!response.ok)throw new Error(payload.detail||'2027 kişisel takvimi hesaplanamadı.');
  const names={Sun:'Güneş',Moon:'Ay',Mercury:'Merkür',Venus:'Venüs',Mars:'Mars',Jupiter:'Jüpiter',Saturn:'Satürn',Uranus:'Uranüs',Neptune:'Neptün',Pluto:'Plüton'};
  const themes={Jupiter:'büyüme, fırsatlar ve yeni ufuklar',Saturn:'sorumluluk, sınırlar ve sağlam temeller',Uranus:'yenilik, özgürleşme ve alışılmışın dışına çıkma',Neptune:'hayaller, sezgiler ve belirsizlikleri ayırt etme',Pluto:'derin dönüşüm ve güç dengeleri'};
  const natalThemes={Sun:'kimliğin, özgüvenin ve hayat yönün',Moon:'duygusal ihtiyaçların ve güven duygun',Venus:'aşk, ilişkiler, uyum ve kişisel değerlerin',Mars:'cesaretin, isteklerin ve harekete geçme biçimin',Jupiter:'inançların, gelişim alanların ve fırsatlara yaklaşımın',Saturn:'sorumlulukların, sınırların ve uzun vadeli hedeflerin'};
  const aspectCopy={
   Kavuşum:'Bu iki enerji aynı noktada buluşuyor. İlgili konu daha görünür ve yoğun hissedilebilir; bu enerjiyi nasıl kullandığın önemli.',
   Altmışlık:'Bu açı astrolojide destekleyici kabul edilir. Küçük ama bilinçli adımlar atarsan bu iki alan arasında iş birliği kurabilirsin.',
   Kare:'Bu açı iki alan arasında gerilim veya çözülmesi gereken bir konuya işaret eder. Acele etmek yerine nerede yeni bir denge gerektiğine bak.',
   Üçgen:'Bu açı iki alan arasında daha rahat bir akışla ilişkilendirilir. Doğal gelen becerilerini ve mevcut imkânlarını değerlendirebilirsin.',
   Karşıt:'Bu açı iki farklı ihtiyacı karşı karşıya getirebilir. Bir tarafı seçmektense ikisine de yer açacak bir denge kurmayı deneyebilirsin.'
  };
  const monthNames=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
  const highlights=payload.highlights||{};
  const highlightMeta=[
   {key:'career',title:'Kariyer zirvesi',icon:'✦'},
   {key:'love',title:'Aşk ve ilişkiler',icon:'♡'},
   {key:'money',title:'Maddi konular',icon:'◇'},
   {key:'personal',title:'Kişisel gelişim',icon:'☾'}
  ];
  const highlightCards=highlightMeta.map(item=>{
   const data=highlights[item.key]||{};
   const month=data.month?monthNames[data.month-1]:'Belirgin dönem yok';
   const ranked=(data.top_months||[]).map(item=>monthNames[item.month-1]+' ('+Number(item.score).toFixed(2)+')').join(' · ');
   const detail=data.month
    ? 'Öne çıkan ilk üç dönem: '+(ranked||month)+'. Puanlar bu algoritma sürümündeki sembolik astrolojik eşleşmeleri gösterir.'
    : 'Bu kategori için seçilen göstergelerde belirgin bir ay öne çıkmadı.';
   const reasons=(data.reasons||[]).map(event=>{
    const transitName=names[event.transit_planet]||event.transit_planet;
    const natalName=names[event.natal_planet]||event.natal_planet;
    return '<li><b>'+escapeHtml(transitName)+' – '+escapeHtml(natalName)+'</b>: '+escapeHtml(event.aspect)+' açısı. '+escapeHtml(transitName)+' geçişi doğum haritanda '+event.transit_house+'. evi ( '+escapeHtml(event.transit_house_theme||'ilgili yaşam alanı')+' ) üzerinde etkili. Doğum haritandaki '+escapeHtml(natalName)+' ise '+event.natal_house+'. evinde; '+escapeHtml(event.natal_planet_theme||'kişisel temaların')+' konularını '+escapeHtml(event.natal_house_theme||'bu yaşam alanında')+' ile birleştiriyor.</li>';
   }).join('');
   const reasonBlock=reasons?'<div class="forecast-reasons"><b>Bu ay neden öne çıkıyor?</b><ul>'+reasons+'</ul></div>':'';
   return '<article class="result-card"><small>'+item.icon+' '+item.title+'</small><h3>'+escapeHtml(month)+'</h3><p>'+escapeHtml(detail)+'</p>'+reasonBlock+'</article>';
  }).join('');
  const placementCards=(payload.natal_placements||[]).map(placement=>{
   const planetName=names[placement.planet]||placement.planet;
   return '<article class="planet-reading"><b>'+escapeHtml(planetName)+' '+placement.house+'. evinde</b><p>'+escapeHtml(planetName)+' doğum haritanda '+placement.house+'. evde yer alıyor. '+escapeHtml(placement.planet_theme)+' temalarını; '+escapeHtml(placement.house_theme)+' alanında deneyimleme biçiminle ilişkilendirir.</p></article>';
  }).join('');
  const placementSection=placementCards?'<section class="result-card"><h3>Doğum haritandaki gezegen yerleşimleri</h3><p class="report-intro">Bir gezegenin bulunduğu ev, o gezegenin temsil ettiği temaların hayatının hangi alanında daha görünür olabileceğini anlatır.</p>'+placementCards+'</section>':'';
  const highlightSection='<section class="result-card"><h3>2027 yılının öne çıkan dönemleri</h3><p class="report-intro">Bu başlıklar doğum haritandaki gezegenlerle 2027 transitlerinin sembolik eşleşmelerinden hesaplandı. Kesin olay veya başarı garantisi değildir.</p><div class="forecast-highlights">'+highlightCards+'</div></section>'+placementSection;
  const monthCards=(payload.months||[]).map(month=>{
   const events=month.events||[];
   const body=events.length?events.map(event=>{
    const movingName=names[event.transit_planet]||event.transit_planet;
    const natalName=names[event.natal_planet]||event.natal_planet;
    const movingTheme=themes[event.transit_planet]||'değişim ve gelişim';
    const natalTheme=natalThemes[event.natal_planet]||'kişisel yaşamındaki ilgili konular';
    const heading=movingName+' · '+natalName+' teması';
    const interpretation=movingName+' gezegeninin '+movingTheme+' teması, doğum haritandaki '+natalName+' ile bağlantı kuruyor. '+natalTheme+' konusunda bu temayı daha yakından fark edebilirsin. '+(aspectCopy[event.aspect]||'Bu dönemi ilgili konuları gözlemlemek ve ihtiyaçlarını anlamak için kullanabilirsin.');
    return '<article class="planet-reading"><b>'+escapeHtml(heading)+'</b><p>'+escapeHtml(interpretation)+'</p><small>'+new Date(event.date+'T12:00:00').toLocaleDateString('tr-TR')+' civarı · '+escapeHtml(movingName)+' '+escapeHtml(event.transit_sign)+' · '+escapeHtml(event.aspect)+' açısı · orb '+event.orb+'°'+(event.retrograde?' · Retro hareket':'')+'</small></article>';
   }).join(''):'<p class="form-note">Bu ay listelenen ana gezegen geçişlerinde belirlenen orb aralığında belirgin bir açı bulunmadı. Bu, hayatında hiçbir gelişme olmayacağı anlamına gelmez; yalnızca bu takvimde öne çıkan bir açı hesaplanmadı.</p>';
   return '<section class="result-card"><h3>'+monthNames[month.month-1]+'</h3>'+body+'</section>';
  }).join('');
  target.innerHTML='<div class="report-kicker">MACSTROLOGY · 2027 KİŞİSEL GÖKYÜZÜ TAKVİMİ</div><p class="report-intro">Doğum haritana göre 2027 yılının öne çıkan dönemleri ve ay ay gökyüzü yorumların.</p>'+highlightSection+monthCards;
 }catch(error){target.innerHTML='<div class="result-card"><strong>2027 takvimi şu an yüklenemedi</strong><p>'+escapeHtml(error.message)+'</p><button type="button" class="text-link" id="forecastRetry">Tekrar dene</button></div>';$('#forecastRetry').addEventListener('click',bindForecast2027);}
}
function openModule(key){if(key==='birth'){birth();return;}const m=modules[key];if(!m)return;openModal(m.title,m.html);if(key==='tarot')bindTarotCards();
if(key==='coffee')bindCoffeeReading();
if(key==='mooncare')bindMoonCareCalendar();
if(key==='forecast2027')bindForecast2027();
if(key==='yildizname')bindStarChart();

if(key==='spirituel')bindSpirituel();}
function $$(s){return [...document.querySelectorAll(s)];}
$('#loginBtn').addEventListener('click',login);
$('#birthBtn').addEventListener('click',birth);
$('#premiumBtn').addEventListener('click',()=>openModal('MACstrology Premium',`<p class="modal-lead">Kişisel gökyüzü yolculuğunu daha derinleştirmek için tasarlanan üyelik.</p><div class="result-card"><strong>Premium ile planlananlar</strong><ul><li>Detaylı doğum haritası raporları</li><li>Kişisel transit ve dönem analizleri</li><li>Genişletilmiş tarot açılımları</li><li>Reklamsız ve kaydedilebilir içerikler</li></ul><small>Fiyatlandırma, ödeme ve üyelik sistemi henüz etkinleştirilmedi.</small></div><button class="gold-btn" id="premiumNotify">Lansmandan haberdar et</button>`));
$('#modalClose').addEventListener('click',closeModal);modal.addEventListener('click',e=>{if(e.target===modal)closeModal();});
$$('[data-module]').forEach(el=>el.addEventListener('click',e=>{e.preventDefault();openModule(el.dataset.module);}));
document.addEventListener('click',e=>{
  const trigger=e.target.closest('[data-module]');
  if(!trigger)return;
  const key=trigger.dataset.module;
  if(key!=='yildizname'&&key!=='mooncare')return;
  e.preventDefault();e.stopImmediatePropagation();
  openModule(key);
},true);

$$( 'a[href="#kesfet"],a[href="#gokyuzu"],a[href="#premium"]' ).forEach(a=>a.addEventListener('click',()=>{if($('.topbar nav').classList.contains('open'))$('.topbar nav').classList.remove('open');}));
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
    const leoPrankActive = item.key === 'leo' && Date.now() < Date.parse('2026-12-22T14:15:00+03:00');
    paragraph.textContent = leoPrankActive ? 'Her şeyiyle Hasan Hamdullah Sakızcı.' : item.text;
    const evidence = document.createElement('small');
    evidence.className = 'horoscope-evidence';
    evidence.textContent = leoPrankActive ? '✦ Aslan burcuna özel sürpriz yorum' : 'Gökyüzü dayanağı: ' + item.transits.slice(0,3).map(t =>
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
  grid.innerHTML = '<div class="horoscope-loading">Bugünün gökyüzü hesaplanıyor… Sunucu uyku modundaysa birkaç saniye sürebilir.</div>';
  if(dateEl) dateEl.textContent='Güncel gezegen geçişleri alınıyor';
  let lastError = null;
  for(let attempt=1;attempt<=3;attempt++){
    try{
      const controller = new AbortController();
      const timeout = setTimeout(()=>controller.abort(),120000);
      let response;
      try{
        response = await fetch('https://macstrology-site.onrender.com/api/horoscope/daily',{
          method:'POST', cache:'no-store', signal:controller.signal,
          headers:{'Accept':'application/json','Content-Type':'application/json'},
          body:JSON.stringify({datetime_utc:null})
        });
      }finally{clearTimeout(timeout);}
      if(!response.ok) throw new Error('Günlük yorum API yanıtı: '+response.status);
      const result = await response.json();
      if(!Array.isArray(result.readings) || result.readings.length!==12) throw new Error('12 burç yorumu alınamadı');
      if(!result.datetime_utc) throw new Error('Hesaplama zamanı API yanıtında bulunamadı');
      const generated = new Date(result.datetime_utc);
      if(Number.isNaN(generated.getTime())) throw new Error('Hesaplama tarihi okunamadı');
      const dateKey = d => new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
      if(dateKey(generated)!==dateKey(new Date())) throw new Error('Sunucudan bugünün tarihiyle eşleşmeyen yorum geldi');
      dailyHoroscopeItems = result.readings;
      if(dateEl){
        dateEl.textContent = new Intl.DateTimeFormat('tr-TR',{dateStyle:'long',timeZone:'Europe/Istanbul'}).format(generated)
          + ' · Bugünün gerçek transitleriyle hesaplandı · Son güncelleme '
          + new Intl.DateTimeFormat('tr-TR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Istanbul'}).format(generated);
      }
      renderDailyHoroscopes();
      return;
    }catch(error){
      lastError = error;
      if(attempt<3){
        grid.innerHTML = '<div class="horoscope-loading">Gökyüzü sunucusu yanıt vermekte gecikti. Yeniden deneniyor ('+attempt+'/3)…</div>';
        await new Promise(resolve=>setTimeout(resolve,attempt*1800));
      }
    }
  }
  grid.innerHTML = '';
  const errorBox = document.createElement('div');
  errorBox.className='horoscope-error';
  const message = document.createElement('p');
  message.textContent='Bugünün burç yorumları şu anda alınamadı. Sunucu bağlantısı kurulamadı: '+(lastError?.message||'bilinmeyen hata');
  const retry = document.createElement('button');
  retry.className='gold-btn';retry.type='button';retry.textContent='Bugünün yorumlarını yeniden hesapla';
  retry.addEventListener('click',()=>loadDailyHoroscopes());
  errorBox.append(message,retry);grid.append(errorBox);
  if(dateEl) dateEl.textContent='Güncel hesaplama bekleniyor';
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
