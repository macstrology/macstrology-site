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
const SUPABASE_URL='https://kpfzadgnybmqjjcpndfa.supabase.co';
const SUPABASE_PUBLISHABLE_KEY='sb_publishable_ear2C0EsPRWAkUjH0YEEyQ_zf5v1B2W';
const supabaseClient=window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
window.macstrologySupabase=supabaseClient;
let currentUser=null;
supabaseClient.auth.getSession().then(({data})=>{currentUser=data.session?.user||null;updateLoginButton();});
supabaseClient.auth.onAuthStateChange((event,session)=>{currentUser=session?.user||null;updateLoginButton();if(event==='PASSWORD_RECOVERY')openSetNewPasswordForm();});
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
 <p class="form-note">${signup?'':'Şifreni mi unuttun? <button type="button" class="text-link" id="forgotPasswordBtn">Şifremi yenile</button>'}</p>
 <p class="form-note">${signup?'Zaten hesabın var mı?':'Henüz hesabın yok mu?'} <button type="button" class="text-link" id="authSwitch">${signup?'Giriş yap':'Üye ol'}</button></p>`);
 $('#authSwitch').addEventListener('click',()=>openAuthForm(signup?'login':'signup'));
 if(!signup)$('#forgotPasswordBtn').addEventListener('click',openPasswordResetForm);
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
function openPasswordResetForm(){
 openModal('Şifreni yenile',`<p class="modal-lead">Hesabına kayıtlı e-posta adresini yaz. Sana güvenli bir şifre yenileme bağlantısı gönderelim.</p>
 <form id="passwordResetForm" class="app-form"><label>E-posta<input name="email" type="email" autocomplete="email" placeholder="ornek@mail.com" required></label><button class="gold-btn" id="passwordResetSubmit" type="submit">Yenileme bağlantısı gönder</button></form>
 <p class="form-note" id="passwordResetMessage" aria-live="polite"></p><p class="form-note"><button type="button" class="text-link" id="backToLogin">Giriş ekranına dön</button></p>`);
 $('#backToLogin').addEventListener('click',()=>openAuthForm('login'));
 $('#passwordResetForm').addEventListener('submit',async event=>{
  event.preventDefault();
  const email=String(new FormData(event.currentTarget).get('email')).trim();
  const button=$('#passwordResetSubmit'),message=$('#passwordResetMessage');
  button.disabled=true;message.textContent='Bağlantı gönderiliyor…';
  try{
   const {error}=await supabaseClient.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin});
   if(error)throw error;
   message.textContent='E-posta adresin kayıtlıysa şifre yenileme bağlantısı gönderildi. Gelen kutunu ve spam klasörünü kontrol et.';
  }catch(error){message.textContent=error.message||'Şifre yenileme bağlantısı gönderilemedi.';}
  finally{button.disabled=false;}
 });
}
function openSetNewPasswordForm(){
 openModal('Yeni şifreni belirle',`<p class="modal-lead">Yeni şifreni iki kez girerek hesabını güvenle güncelle.</p>
 <form id="setNewPasswordForm" class="app-form"><label>Yeni şifre<input name="password" type="password" autocomplete="new-password" minlength="8" required></label><label>Yeni şifre (tekrar)<input name="confirmPassword" type="password" autocomplete="new-password" minlength="8" required></label><button class="gold-btn" id="setNewPasswordSubmit" type="submit">Şifremi kaydet</button></form><p class="form-note" id="setNewPasswordMessage" aria-live="polite"></p>`);
 $('#setNewPasswordForm').addEventListener('submit',async event=>{
  event.preventDefault();
  const form=new FormData(event.currentTarget),password=String(form.get('password')),confirmPassword=String(form.get('confirmPassword'));
  const message=$('#setNewPasswordMessage'),button=$('#setNewPasswordSubmit');
  if(password!==confirmPassword){message.textContent='Şifreler birbiriyle eşleşmiyor.';return;}
  button.disabled=true;message.textContent='Şifren güncelleniyor…';
  try{
   const {error}=await supabaseClient.auth.updateUser({password});
   if(error)throw error;
   notify('Şifren başarıyla güncellendi. ✦');closeModal();
  }catch(error){message.textContent=error.message||'Şifre güncellenemedi. Yeni bir bağlantı isteyebilirsin.';}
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
  ['Deli','Yeni bir döngünün eşiğinde olmayı, merakı, özgürlüğü ve henüz bütün ayrıntıları bilinmeyen bir yola adım atmayı anlatır. Bu kart bazen cesur bir başlangıcı, bazen de hazırlıksızca atılan adımın getirdiği dağınıklığı gösterir.','İçindeki yenilik arzusunu küçümseme; ama heyecanla gerçekçi hazırlığı birbirinden ayır.'],
  ['Büyücü','Elindeki becerileri, bilgiyi, iletişimi ve fırsatları tek bir amaç doğrultusunda birleştirme gücüdür. Beklediğin şeyin yalnızca dışarıdan gelmesini beklemek yerine, sahip olduğun kaynakları nasıl kullanabileceğini hatırlatır. Gölge tarafında ise güzel söz verip eyleme geçmemek veya gücü dağınık kullanmak vardır.','Niyetini somutlaştır; hangi becerini, bağlantını veya imkânını bugün harekete geçirebileceğini belirle.'],
  ['Azize','Henüz görünür olmayan bilgiyi, sezgiyi, içe dönük gözlemi ve aceleyle açıklığa kavuşturulamayan konuları temsil eder. Her şeyin hemen söylenmediği, bazı cevapların sessizlikte ve dikkatli gözlemde belirdiği bir dönem olabilir. Bu kart kanıtsız şüpheyi değil, sezgiyi gerçeklerle birlikte tartmayı önerir.','Acele hüküm verme; bilmediğin şeyi biliyormuş gibi doldurmak yerine gözlemle ve doğru soruları sor.'],
  ['İmparatoriçe','Üretkenlik, bereket, yaratıcılık, bakım verme ve bir şeyin kök salıp büyümesiyle ilgilidir. İlişkide şefkat ve yakınlığı, işte yaratıcı üretimi, kişisel yaşamda kendine iyi bakmayı vurgulayabilir. Gölge tarafında başkalarını beslerken kendi ihtiyaçlarını ihmal etmek veya aşırı konfor alanında kalmak bulunur.','Emek verdiğin şeyi besle; ama bakım verirken kendi enerjini ve sınırlarını da koru.'],
  ['İmparator','Düzen kurma, sorumluluk alma, sınır çizme, otorite ve sağlam yapı oluşturma arketipidir. Belirsizliği azaltmak için plan, disiplin ve net karar gerektiğini anlatır. Bazen güçlü bir yönetici figürünü, bazen de kişinin kendi hayatının yönetimini eline almasını simgeler. Katılaşma ve kontrol etme ihtiyacı gölge yönüdür.','Kurallarını ve önceliklerini belirle; sağlam dur ama değişen koşullara uyum gösterecek esnekliği kaybetme.'],
  ['Başrahip','Eğitim, gelenek, kurumlar, etik değerler, öğretmenler ve ortak kabul gören yöntemlerle ilgilidir. Bir ustadan öğrenmek, resmî bir süreçten geçmek veya kendi inançlarını sorgulayıp sağlam bir ilke oluşturmak gündeme gelebilir. Körü körüne uyum sağlamak yerine, öğrendiğini kendi değer süzgecinden geçirmek önemlidir.','Rehberlik almaktan çekinme; fakat başkasının doğrusu ile kendi değerlerinin gerçekten örtüşüp örtüşmediğini sorgula.'],
  ['Âşıklar','Yalnızca romantik aşkı değil, güçlü bağları, karşılıklı açıklığı ve değerlerinle uyumlu bir seçim yapmayı anlatır. İki seçenek arasında kalmak, bir ilişkide dürüst bir konuşma yapmak veya kalp ile akıl arasında bütünlük kurmak bu kartın alanıdır. Uyum, ancak iki tarafın da özgür ve dürüst tercihiyle gelişir.','Seçimini korkudan ya da yalnız kalma kaygısından değil, gerçekten önem verdiğin değerlerden hareketle yap.'],
  ['Savaş Arabası','Kararlılık, yön tayini, irade ve birbirine zıt güçleri aynı hedefe doğru yönetme becerisidir. Önünde engeller olsa da dağılmadan ilerleme potansiyelini gösterir. Ancak hız tek başına başarı değildir; kontrolsüz acele, inat veya her şeyi tek başına yapma çabası yorabilir.','Hedefini netleştir, enerjini dağıtan şeyleri azalt ve ilerlemeni düzenli adımlarla ölç.'],
  ['Güç','Baskı kurmadan etkili olmayı, sabrı, öz denetimi, şefkati ve içsel dayanıklılığı simgeler. Zor bir durumla mücadele ederken sertleşmek yerine sakin kalabilme becerisini vurgular. Bu kart zayıflık değil, duygularını tanıyıp onları yönetebilme gücüdür.','Kendine ve başkalarına karşı nazik ama kararlı ol; sabır gösterirken sınırlarını da koru.'],
  ['Ermiş','İçe dönüş, yalnız kalarak düşünme, deneyimden doğan bilgelik ve kendi cevabını arama dönemidir. Dışarıdan gelen sesler çoğaldığında kendi önceliklerini duymak zorlaşabilir. Ermiş geri çekilmeyi sonsuz bir bekleyişe çevirmemeyi de hatırlatır: düşün, öğren ve sonra yeniden adım at.','Biraz mesafe kazan; fakat düşünmeyi eylemin yerine koyma.'],
  ['Kader Çarkı','Döngülerin değişmesini, beklenmedik gelişmeleri, zamanlamayı ve kontrolümüz dışındaki koşulları temsil eder. Bir dönemin kapanıp başka bir dönemin açılması mümkündür; ancak kart tek başına şans garantisi vermez. Değişen koşullara nasıl karşılık verdiğin belirleyicidir.','Değişimi fark et, fırsatları değerlendir ve kontrol edemediğin şeyler yerine vereceğin tepkiye odaklan.'],
  ['Adalet','Dürüstlük, denge, hakkaniyet, kararların sonuçları ve somut gerçeklerle yüzleşmekle ilgilidir. Sözlerden çok kanıtların, niyetlerden çok tutarlı davranışların önemini vurgular. Resmî işler, sözleşmeler veya değerlendirme süreçleri de gündeme gelebilir.','Bilgiyi dikkatle topla; karar verirken hem kendine hem başkalarına adil davran.'],
  ['Asılan Adam','Bekleme, gönüllü duraklama, fedakârlığın sınırları ve olaya başka açıdan bakma ihtiyacıdır. İlerleme durmuş gibi görünse de bu ara dönem, neyin gerçekten gerekli olduğunu anlamaya yarayabilir. Sürekli kendinden vazgeçmek veya kararsızlığı uzatmak ise kartın gölge tarafıdır.','Zorlayarak sonuç almaya çalışma; bakış açını değiştir ve bekleyişin sana ne öğrettiğini sorgula.'],
  ['Ölüm','Fiziksel ölümü değil, tamamlanmış bir dönemi, köklü değişimi ve artık işlevini yitirmiş bir kalıbı geride bırakmayı simgeler. Bir kapı kapanırken yeni bir düzen için yer açılır. Değişim her zaman kolay değildir; ama eski biçimi korumaya çalışmak da enerjiyi tüketebilir.','Biteni inkâr etme; vedalaşman gereken alışkanlığı veya beklentiyi fark edip dönüşüme alan aç.'],
  ['Denge','Farklı ihtiyaçları uyumlu biçimde bir araya getirmeyi, ölçülülüğü, sabrı ve aşırılıklardan uzaklaşmayı anlatır. İyileşme çoğu zaman tek bir büyük hamleden değil, sürdürülebilir küçük ayarlamalardan gelir. İlişkilerde uzlaşma, işte iş-yaşam dengesi ve duygularda sakinleşme temalarını taşıyabilir.','Acele etmeden orta yolu kur; sana iyi gelen ritmi küçük ama devamlı adımlarla oluştur.'],
  ['Şeytan','Bağımlılık yapan döngüler, takıntılar, güç mücadeleleri, aşırı bağlılık ve özgürlüğü daraltan arzularla ilgilidir. Bu kart kötü bir kader ilan etmez; hangi bağın seçim alanını daralttığını dürüstçe görmeye çağırır. Maddi veya duygusal bir alışkanlık, korku ya da onay ihtiyacı öne çıkabilir.','Seni bağlayan şeyin gerçek gücünü incele; kontrolü geri almak için küçük ve uygulanabilir bir sınır koy.'],
  ['Kule','Sağlam sanılan bir yapının çatlamasını, beklenmedik fark edişi ve gerçeğin saklanamaz hâle gelmesini anlatır. Sarsıcı olabilir; fakat bazen zaten dayanıksız olanı görünür kılar. Her ani değişim felaket değildir; önemli olan yıkılanın yerine daha dürüst ve sağlam bir temel kurmaktır.','Gerçekleri erteleme; önce neyin artık işlemediğini kabul et, sonra acele etmeden yeniden yapılandır.'],
  ['Yıldız','Umut, ilham, iyileşme, kendine yeniden güvenme ve uzun vadeli hedeflere bağlanma kartıdır. Zorlu bir dönemin ardından nefes alma ve geleceğe daha açık bakma hissi getirebilir. Yıldız pasif bekleyiş değil, umudu besleyen düzenli çabayı da anlatır.','İyileşmeye zaman tanı; sana ilham veren hedefe küçük ama istikrarlı adımlarla yaklaş.'],
  ['Ay','Belirsizlik, güçlü duygular, bilinçaltı, sezgiler ve gerçeğin henüz tam seçilemediği durumlarla ilgilidir. Kaygı bazen sezgi gibi hissedilebilir; bu yüzden eksik bilgiyi korkuyla tamamlamamak gerekir. Rüyalar, belirsiz iletişim veya karışık işaretler gündeme gelebilir.','Netleşmeyen konuda kesin hüküm verme; sezgini dinle ama doğrulanabilir bilgi aramayı sürdür.'],
  ['Güneş','Açıklık, canlılık, görünür başarı, neşe ve özgüvenin güçlenmesini temsil eder. Emeklerin fark edilmesi, içten iletişim ve bir konunun daha anlaşılır hâle gelmesiyle ilişkilidir. Yine de olumlu enerji, hiçbir çaba göstermeden her şeyin kusursuz olacağı anlamına gelmez.','Başarını küçümseme; görünür olmaktan çekinme ve iyi giden şeyleri büyütmeye devam et.'],
  ['Mahkeme','Uyanış, geçmiş deneyimleri değerlendirme, çağrını duyma ve önemli bir kararı ertelemeden ele alma zamanıdır. Eski bir konunun yeniden gündeme gelmesi, geçmişle hesaplaşma veya yeni bir yön seçme ihtimali taşır. Amaç kendini yargılamak değil, öğrendiklerini kullanarak daha bilinçli ilerlemektir.','Geçmişten ders çıkar; suçlulukta kalmak yerine bugün verebileceğin olgun karara yönel.'],
  ['Dünya','Bir döngünün tamamlanması, bütünlük, ustalık ve uzun süredir emek verilen bir işin sonuçlanmasıyla ilgilidir. Mezuniyet, proje bitişi, önemli bir eşiği aşma veya yeni bir seviyeye geçişi simgeleyebilir. Tamamlanma aynı zamanda yeni bir yolculuğun başlangıcıdır.','Emeğinin karşılığını gör ve tamamladığın aşamayı sahiplen; ardından yeni hedefini bilinçle seç.']
 ];
 const suits=[
  {name:'Değnek',theme:'tutku, girişim, yaratıcılık, cesaret ve kariyer hamleleri',area:{'Aşk ve ilişkiler':'çekim, ilişkinin canlılığı ve ortak heyecan','İş ve kariyer':'inisiyatif, proje, girişim, liderlik ve görünürlük','Para ve bereket':'kazanç yaratmak için harekete geçme ve risk yönetimi','Kişisel yolculuk':'motivasyon, cesaret ve kendini ortaya koyma'}},
  {name:'Kupa',theme:'duygular, aşk, bağlar, empati ve sezgiler',area:{'Aşk ve ilişkiler':'duygusal yakınlık, karşılıklılık ve kalpten iletişim','İş ve kariyer':'iş tatmini, ekip uyumu ve yaptığın işle bağ kurma','Para ve bereket':'duygusal harcamalar ve maddi güven ihtiyacı','Kişisel yolculuk':'duygusal ihtiyaçları tanımak ve kendine şefkat'}},
  {name:'Kılıç',theme:'zihin, iletişim, kararlar, mücadele ve gerçeği ayırt etmek',area:{'Aşk ve ilişkiler':'açık konuşma, yanlış anlaşılmalar ve zihinsel mesafe','İş ve kariyer':'mülakat, analiz, rekabet, karar ve net iletişim','Para ve bereket':'bütçe kararı, sözleşme ve dikkatli değerlendirme','Kişisel yolculuk':'kaygılı düşünce kalıpları ve zihinsel berraklık'}},
  {name:'Tılsım',theme:'iş, para, eğitim, beden, güvenlik ve somut sonuçlar',area:{'Aşk ve ilişkiler':'güven, sadakat, istikrar ve ilişkinin günlük emeği','İş ve kariyer':'iş fırsatı, beceri, eğitim, maddi karşılık ve kalıcı düzen','Para ve bereket':'birikim, kaynak yönetimi ve uzun vadeli güven','Kişisel yolculuk':'özdeğer, bedenle bağ ve sürdürülebilir alışkanlıklar'}}
 ];
 const ranks=[
  ['As','tohum niteliğinde yeni fırsat, başlangıç ve potansiyel','Önüne yeni bir imkân çıkarsa onu büyütmek için ilk somut adımı at.'],
  ['İki','denge kurma, seçenekleri tartma ve öncelik belirleme','İki ihtimali karşılaştır; kararını yalnızca kısa vadeli rahatlığa göre verme.'],
  ['Üç','iş birliği, öğrenme, ekip çalışması ve ilk görünür ilerleme','Destek almaya açık ol; ortak emek ve geri bildirim süreci güçlendirebilir.'],
  ['Dört','istikrar, temel oluşturma, güven ve mevcut düzeni koruma','Kurduklarını sağlamlaştır; rahatlık alanının seni durağanlaştırmasına izin verme.'],
  ['Beş','gerilim, rekabet, eksiklik hissi veya fikir ayrılığı','Her mücadeleye girmek zorunda değilsin; asıl ihtiyacını belirleyip enerjini koru.'],
  ['Altı','karşılıklılık, paylaşım, destek ve daha dengeli alışveriş','Alıp vermedeki dengeyi gözden geçir; yardım istemeyi veya sınır koymayı değerlendir.'],
  ['Yedi','sabır, sınanma, strateji ve sonuçları gözden geçirme','Hemen sonuç bekleme; ilerlemeni ölç ve gerekiyorsa yöntemini değiştir.'],
  ['Sekiz','hareket, tekrar, disiplin ve beceride ustalaşma','Düzenli çalışma ve odak, dağınık çabadan daha çok sonuç getirebilir.'],
  ['Dokuz','olgunlaşma, kişisel kazanım ve son aşamaya yaklaşma','Elde ettiğin ilerlemeyi fark et; son adım öncesinde kaynaklarını iyi yönet.'],
  ['On','bir döngünün tamamlanması, sonuç ve yeni sorumluluk','Tamamlanan süreci değerlendir; başarıyı sürdürülebilir bir düzene dönüştür.'],
  ['Uşak','merak, haber, başlangıç düzeyinde öğrenme ve keşif','Yeni bilgiye açık ol; acemi olmaktan çekinmeden soru sor ve dene.'],
  ['Şövalye','hareket, hedefe yönelme ve güçlü motivasyon','İstekli ol ama aceleci davranma; hızını koşullara göre ayarla.'],
  ['Kraliçe','olgunlaşmış nitelik, sezgisel ustalık, öz güven ve üretkenlik','Bu alanda kendi değerini bil; hem alıcı hem verici olmayı dengede tut.'],
  ['Kral','yetkinlik, sorumluluk, yönetim ve olgun karar','Kontrolü bilinçle üstlen; deneyimini somut ve adil bir karara dönüştür.']
 ];
 const deck=majors.map(([name,meaning,advice])=>({name,meaning,advice,major:true}));
 suits.forEach(suit=>ranks.forEach((rank,index)=>deck.push({name:rank[0]+' '+suit.name,meaning:suit.theme+' alanında '+rank[1]+'.',advice:rank[2],suit:suit.name,rank:rank[0],suitTheme:suit.theme,area:suit.area})));
 for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
 const topic=modalBody.querySelector('#tarotTopic');
 const questionField=modalBody.querySelector('#tarotQuestion');
 const resultRoot=$('#tarotResult');
 const drawn=[];
 const topicLens={
  'Aşk ve ilişkiler':'Bu açılımı ilişkilerde karşılıklılık, güven, iletişim ve duygusal ihtiyaçlar açısından okuyorum. Kartlar başka bir kişinin zihnini kesin olarak göstermez; senin gözlemleyebileceğin davranışları ve kendi seçim alanını anlamana yardım eder.',
  'İş ve kariyer':'Bu açılımı mesleki yön, başvuru ve fırsatlar, becerilerini görünür kılma, iş ortamı ve maddi karşılık açısından okuyorum. Kartlar kesin işe giriş tarihi vermez; hangi koşulları güçlendirmen gerektiğini ve fırsata nasıl hazırlanabileceğini düşündürür.',
  'Para ve bereket':'Bu açılımı gelir-gider dengesi, kaynak yönetimi, güvenlik ve maddi kararlar açısından ele alıyorum. Kartlar garanti kazanç veya kayıp haberi değildir; daha bilinçli karar vermen için sembolik bir çerçeve sunar.',
  'Kişisel yolculuk':'Bu açılımı özdeğer, sınırlar, alışkanlıklar, cesaret ve değişim ihtiyacı üzerinden yorumluyorum. Burada asıl mesele dışarıdan gelecek onaydan çok kendi ihtiyaçlarını tanıman.',
  'Genel':'Bu açılımı yaşamındaki öncelikler, değişen koşullar, ilişkiler ve kendi karar alanın arasında denge kurma çerçevesinde okuyorum.'
 };
 function cardForTopic(card,selectedTopic){
  if(card.major)return card.meaning;
  return (card.area[selectedTopic]||card.suitTheme)+' açısından '+card.meaning;
 }
 function positionReading(card,index,selectedTopic,userQuestion){
  const lens=topicLens[selectedTopic]||topicLens.Genel;
  const area=cardForTopic(card,selectedTopic);
  const positionLead=[
   'Geçmiş konumunda bu kart, bugünkü noktaya gelirken etkisini taşıdığın deneyimi veya alışkanlığı anlatıyor.',
   'Şimdiki konumunda kart, şu anda içinde bulunduğun ana temayı ve dikkatini vermen gereken yeri gösteriyor.',
   'Olası yön konumunda kart, bugünkü eğilimler ve seçimlerin devam ederse gelişebilecek ihtimali anlatıyor; değişmez bir gelecek hükmü değil.'
  ][index];
  let text=positionLead+' '+area+' ';
  if(card.major)text+=card.advice;
  else text+=card.advice;
  if(userQuestion){
   text+=' Sorduğun “'+userQuestion+'” sorusuyla bağlantısı şu: kartı doğrudan ve kesin bir evet-hayır cevabı gibi değil, sorunun içindeki koşulları görünür kılan bir işaret olarak okuyorum. '+(selectedTopic==='İş ve kariyer'?'Burada özellikle hazırlık, becerini gösterme, doğru fırsata yönelme ve süreci takip etme payın önemli.':selectedTopic==='Aşk ve ilişkiler'?'Burada özellikle sözlerden çok tutarlı davranışlara, karşılıklı emeğe ve kendi duygusal sınırlarına bakmanı öneriyor.':selectedTopic==='Para ve bereket'?'Burada özellikle bütçe, risk ve uzun vadeli güvenliği birlikte düşünmek önemli.':'Bu soruda kendi ihtiyacını, kontrol edebildiğin adımları ve henüz netleşmemiş koşulları birbirinden ayırman önemli.');
  }else{
   text+=' '+lens;
  }
  return text;
 }
 document.querySelectorAll('.tarot-card').forEach(button=>{
  button.addEventListener('click',()=>{
   if(button.disabled||drawn.length>=3)return;
   const selectedTopic=topic?.value||'Genel';
   const userQuestion=questionField?.value.trim()||'';
   const card=deck[Number(button.dataset.deckIndex)];
   if(!card)return;
   drawn.push(card);button.disabled=true;
   button.querySelector('span').textContent='✧';button.querySelector('b').textContent=card.name;button.querySelector('small').textContent='Seçildi';button.classList.add('is-selected');
   const status=modalBody.querySelector('#tarotPickStatus');
   if(status)status.textContent=drawn.length+'/3 kart seçildi'+(drawn.length<3?' · Sıradaki: '+positions[drawn.length]:' · Açılım tamamlandı');
   const result=document.createElement('article');result.className='result-card tarot-reading-card';
   const label=document.createElement('span');label.textContent=positions[drawn.length-1];
   const title=document.createElement('strong');title.textContent=card.name;
   const meaning=document.createElement('p');meaning.textContent=cardForTopic(card,selectedTopic);
   const detail=document.createElement('p');detail.textContent=positionReading(card,drawn.length-1,selectedTopic,userQuestion);
   result.append(label,title,meaning,detail);resultRoot.append(result);
   if(drawn.length===3){
    const note=document.createElement('section');note.className='result-card tarot-summary';
    const summaryTitle=document.createElement('strong');summaryTitle.textContent='Açılımının özeti';
    const summary=document.createElement('p');
    const past=drawn[0],present=drawn[1],future=drawn[2];
    let synthesis='Üç kartın hikâyesi birbirini tamamlıyor: '+past.name+' geçmişten gelen zemini, '+present.name+' bugünkü ana meseleyi, '+future.name+' ise bu sürecin hangi yöne evrilebileceğini anlatıyor. ';
    synthesis+='Geçmişteki temayı fark edip bugünkü tavrını bilinçli biçimde değiştirdiğinde, olası yönü de dönüştürme gücün var. ';
    synthesis+=userQuestion?'Soruna özel yanıtım (“'+userQuestion+'”): ':'Bu açılımın sana bıraktığı ana mesaj: ';
    if(userQuestion){
     synthesis+=selectedTopic==='İş ve kariyer'
      ? 'Kartlar kesin bir tarih veya garanti edilmiş sonuç söylemiyor. Ancak bu üçlü, geçmişten taşıdığın deneyimi ve tereddüdü geride bırakıp şu anda becerini daha görünür kılman, başvurularını seçici ve düzenli yürütmen, yeni bağlantılara açık olman gerektiğini vurguluyor. İstediğin işe yaklaşmanı sağlayacak şey yalnızca beklemek değil; hazırlık, doğru fırsat ve istikrarlı takip. Olası yön kartı bu çabanın hangi niteliği güçlendirebileceğini gösteriyor, sonucu senin yerine belirlemiyor.'
      : selectedTopic==='Aşk ve ilişkiler'
      ? 'Bu üçlü sana karşı tarafın ne düşündüğünü kesin olarak söylemez; ilişkinin geçmişten taşıdığı dinamiği, bugün ihtiyaç duyduğun açıklığı ve bundan sonra hangi davranışların sana iyi geleceğini gösterir. Sözlerden çok tutarlılığa, karşılıklı emeğe ve sınırlarına bak. Bir bağın ilerlemesi iki kişinin de açık ve istekli olmasına bağlı.'
      : selectedTopic==='Para ve bereket'
      ? 'Kartlar kesin bir kazanç veya kayıp vadetmiyor. Maddi konularda acele karar yerine plan, kaynaklarını tanıma ve sürdürülebilir adımlar öne çıkıyor. Riskleri görerek ilerlersen seçeneklerini daha sağlam değerlendirebilirsin.'
      : 'Kartların ortak mesajı, sorunun sonucunu tek bir işarete bağlamadan geçmişten gelen kalıbı fark etmek, bugünkü seçimini netleştirmek ve kontrolündeki adımı atmaktır. Henüz belli olmayan koşullara alan bırakırken kendi gücünü de küçümseme.';
    }else{
     synthesis+='Önce seni buraya getiren alışkanlığı ve deneyimi anla; sonra bugünkü ihtiyacını dürüstçe belirle. Son kart bir kader hükmü değil, mevcut tutumunla şekillenebilecek olası yönü gösteriyor. Bu nedenle açılımın en güçlü tavsiyesi, farkındalığı somut bir karara dönüştürmen.';
    }
    const lens=document.createElement('p');lens.textContent=topicLens[selectedTopic]||topicLens.Genel;
    const caveat=document.createElement('small');caveat.textContent='Tarotun geleneksel sembolizmine dayalı yorumdur; kesin gelecek bilgisi veya değişmez kader hükmü değildir.';
    note.append(summaryTitle,summary,lens,caveat);resultRoot.append(note);
    const again=document.createElement('button');again.className='gold-btn';again.textContent='Yeni açılım yap';again.addEventListener('click',()=>openModule('tarot'));resultRoot.append(again);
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
 if(!form || form.dataset.bound==='true')return;
 form.dataset.bound='true';
 const submitButton=form.querySelector('#starSubmit');
 const inlineStatus=document.createElement('p');inlineStatus.className='form-note';inlineStatus.setAttribute('role','status');inlineStatus.setAttribute('aria-live','polite');submitButton.insertAdjacentElement('afterend',inlineStatus);
 submitButton.addEventListener('click',()=>{inlineStatus.textContent='Buton çalışıyor; doğum bilgilerin kontrol ediliyor…';});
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
  if(!currentUser){
   inlineStatus.textContent='Hesap oturumu kontrol ediliyor…';
   try{const {data:{session},error:sessionError}=await supabaseClient.auth.getSession();if(sessionError)throw sessionError;currentUser=session?.user||null;}
   catch(sessionError){inlineStatus.textContent='Oturum kontrol edilemedi: '+sessionError.message;return;}
   if(!currentUser){inlineStatus.textContent='Doğum haritasını kaydetmek için önce giriş yapmalısın.';openAuthForm('login');return;}
  }
  const cityName=form.elements.city.selectedOptions[0]?.textContent?.trim()||city;
  button.disabled=true;button.textContent='Bilgilerin kaydediliyor…';inlineStatus.textContent='Doğum bilgilerin hesabına kaydediliyor…';
  try{
   await saveBirthDetails({birthDate:String(data.get('date')),birthTime:String(data.get('time')),birthCity:cityName,latitude,longitude});
  }catch(saveError){
   inlineStatus.textContent=saveError.message;button.disabled=false;button.textContent='Doğum haritamı hesapla ✦';return;
  }
  button.disabled=true;button.textContent='Haritan hazırlanıyor…';inlineStatus.textContent='Sunucudan astronomik hesaplama bekleniyor…';
  result.innerHTML='<div class="result-card"><strong>Doğum haritan hazırlanıyor</strong><p>Gezegenler, evler ve temel açılar hesaplanıyor…</p></div>';
  try{
   const chartController=new AbortController();
   const chartTimeout=setTimeout(()=>chartController.abort(),60000);
   let response,payload;
   try{
    response=await fetch('https://macstrology-site.onrender.com/api/chart',{method:'POST',cache:'no-store',signal:chartController.signal,headers:{'Accept':'application/json','Content-Type':'application/json'},body:JSON.stringify({birth_datetime:localDate.toISOString(),latitude,longitude,house_system:'P'})});
    const responseText=await response.text();
    try{payload=responseText?JSON.parse(responseText):{};}catch{throw new Error('Hesaplama sunucusu okunamayan bir yanıt gönderdi.');}
   }catch(requestError){
    if(requestError.name==='AbortError')throw new Error('Doğum haritası sunucusu 60 saniye içinde yanıt vermedi. Biraz sonra yeniden deneyebilirsin.');
    if(requestError instanceof TypeError)throw new Error('Doğum haritası sunucusuna bağlanılamadı. İnternet veya sunucu bağlantısını kontrol edip yeniden dene.');
    throw requestError;
   }finally{clearTimeout(chartTimeout);}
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
   // Shadow Lens: chart-informed, playful self-reflection with a user-controlled tone.
   const shadowPanel=document.createElement('section');shadowPanel.className='shadow-lens result-card';
   const shadowTitle=document.createElement('div');shadowTitle.className='report-kicker';shadowTitle.textContent='MACSTROLOGY · GÖLGE AYNA';
   const shadowHeading=document.createElement('h3');shadowHeading.className='report-section-title';shadowHeading.textContent='Haritanın filtresiz tarafı';
   const shadowIntro=document.createElement('p');shadowIntro.className='report-copy';shadowIntro.textContent='Aynı sembolik yorumu iki ayrı tonda oku. Sert mod aşağılamak için değil, kendine dürüstçe bakman için hafifçe dürter.';
   const toneControls=document.createElement('div');toneControls.className='shadow-tone-controls';
   const softBtn=document.createElement('button');softBtn.type='button';softBtn.className='gold-btn';softBtn.textContent='Yumuşak Dil';
   const bluntBtn=document.createElement('button');bluntBtn.type='button';bluntBtn.className='shadow-secondary';bluntBtn.textContent='Gerçekleri Yüzüme Vur';
   const shadowText=document.createElement('blockquote');shadowText.className='shadow-quote';
   const shareBtn=document.createElement('button');shareBtn.type='button';shareBtn.className='gold-btn';shareBtn.textContent='Hikâye kartı oluştur ↗';
   const shareHint=document.createElement('small');shareHint.className='form-note';shareHint.textContent='Kartı PNG olarak indirebilir veya cihazının paylaşım menüsünü açabilirsin.';
   const shadowData=[
    {key:'Venus',soft:'İlişkilerde uyumu önemsiyorsun. Bazen kendi isteğini söylemeden önce ortamın huzurunu korumaya çalışabilirsin.',sharp:'Herkes rahat etsin diye kendi isteklerini sessize alıyorsan, tebrikler: ilişkinin müşteri hizmetleri yine sensin. Ama senin de bir ihtiyacın var.'},
    {key:'Mars',soft:'Harekete geçmek için güçlü bir istek duyabilirsin. Enerjini tek bir hedefe yöneltmek sana iyi gelebilir.',sharp:'Bir şeyi çok istemekle ona başlamak aynı şey değil. Motivasyonun fragmanı güzel; filmi çekmeye ne zaman başlıyoruz?'},
    {key:'Saturn',soft:'Sorumluluk duygun yüksek olabilir. Kendine koyduğun ölçütlerin ne kadar gerçekçi olduğunu ara sıra kontrol et.',sharp:'Kendine çıtayı o kadar yükseltiyorsun ki bazen başlamamak için bahanen hazır oluyor. Mükemmeliyetçilik, şık giyinmiş erteleme olabilir.'},
    {key:'Mercury',soft:'Düşüncelerini ayrıntılı değerlendirme eğilimin olabilir. Her ihtimali çözmeye çalışırken kararını geciktirmemeye dikkat et.',sharp:'Kafanda toplantı üstüne toplantı yapıp hâlâ karar alamadıysan, zihninin yönetim kurulu artık dağılabilir.'},
    {key:'Neptune',soft:'Hayallerin ve sezgilerin güçlü bir iç dünya yaratabilir. Beklentiyle gerçeği birbirinden ayırmak sana alan açar.',sharp:'Potansiyeline âşık olup mevcut davranışı görmezden gelme. İnsanlar vaat ettikleri kişi değil, düzenli olarak yaptıkları şeylerdir.'},
    {key:'Pluto',soft:'Değişim ve kontrol temaları hayatında derin düşünme alanları açabilir. Her şeyi tek başına yönetmek zorunda değilsin.',sharp:'Kontrolü bırakmak zor geliyorsa, her şeyi yönetmek zorunda olmadığını hatırla. Hayat senin kişisel proje yönetim aracın değil.'}
   ];
   const selectedShadows=shadowData.filter(item=>planets[item.key]).slice(0,3);
   const fallbackShadow={soft:'Haritandaki semboller, kendine daha yakından bakman için bir davet sunuyor. Günlük hayatta tekrar eden davranışlarını gözlemle.',sharp:'Harita sana bahane üretmiyor; sadece aynayı tutuyor. Aynaya bakmak kolay, gördüğün şeyi değiştirmek asıl mesele.'};
   const makeShadowCopy=mode=>selectedShadows.length?selectedShadows.map(item=>{const placement=planets[item.key];const house=rows.find(row=>row.key===item.key)?.house;const base=mode==='sharp'?item.sharp:item.soft;return base+' Haritanda '+(item.key==='Venus'?'Venüs':item.key==='Mars'?'Mars':item.key==='Saturn'?'Satürn':item.key==='Mercury'?'Merkür':item.key==='Neptune'?'Neptün':'Plüton')+' '+(placement?.sign||'')+' burcunda'+(house?' ve '+house+'. ev alanında':'')+' yer alıyor; bu yerleşimin temasını kendi deneyimlerinle karşılaştır.';}).join(' '):(mode==='sharp'?fallbackShadow.sharp:fallbackShadow.soft);
   let selectedTone='soft';
   const paintTone=mode=>{selectedTone=mode;shadowText.textContent=makeShadowCopy(mode);softBtn.classList.toggle('active',mode==='soft');bluntBtn.classList.toggle('active',mode==='sharp');};
   softBtn.addEventListener('click',()=>paintTone('soft'));bluntBtn.addEventListener('click',()=>paintTone('sharp'));
   shareBtn.addEventListener('click',async()=>{
    const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;
    const ctx=canvas.getContext('2d');const grad=ctx.createLinearGradient(0,0,1080,1920);grad.addColorStop(0,'#101d38');grad.addColorStop(1,'#080d1c');ctx.fillStyle=grad;ctx.fillRect(0,0,1080,1920);
    ctx.strokeStyle='rgba(233,205,169,.5)';ctx.lineWidth=2;ctx.strokeRect(58,58,964,1804);
    ctx.fillStyle='#e9cda9';ctx.font='600 30px Arial';ctx.fillText('✦ MACSTROLOGY',105,155);
    ctx.fillStyle='#f3dfc5';ctx.font='48px Georgia';ctx.fillText(selectedTone==='sharp'?'GERÇEKLERİ YÜZÜME VUR':'YUMUŞAK DİL',105,300);
    ctx.fillStyle='#e9cda9';ctx.font='italic 62px Georgia';ctx.fillText('Gölge Aynam',105,420);
    ctx.fillStyle='#f4eee6';ctx.font='40px Georgia';
    const words=shadowText.textContent.split(/\s+/);let line='',y=570;for(const word of words){const test=line+word+' ';if(ctx.measureText(test).width>850){ctx.fillText(line,105,y);line=word+' ';y+=66;}else line=test;}if(line)ctx.fillText(line,105,y);
    ctx.fillStyle='rgba(233,205,169,.8)';ctx.font='26px Arial';ctx.fillText('Doğum haritası sembolizminden ilham alan kişisel farkındalık notu.',105,1710);
    ctx.fillStyle='#e9cda9';ctx.font='28px Arial';ctx.fillText('macstrolgy.tr',105,1780);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob){notify('Kart oluşturulamadı.');return;}
    const file=new File([blob],'macstrology-golge-aynam.png',{type:'image/png'});
    const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='macstrology-golge-aynam.png';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);notify('Hikâye kartın PNG olarak indirildi. Instagram Hikâyeler’den paylaşabilirsin.');
   });
   toneControls.append(softBtn,bluntBtn);shadowPanel.append(shadowTitle,shadowHeading,shadowIntro,toneControls,shadowText,shareBtn,shareHint);result.append(shadowPanel);paintTone('soft');
  }catch(error){inlineStatus.textContent=error.message;const card=document.createElement('div');card.className='result-card';const h=document.createElement('strong');h.textContent='Hesaplama tamamlanamadı';const p=document.createElement('p');p.textContent=error.message;card.append(h,p);result.replaceChildren(card);}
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
$('#loginBtn')?.addEventListener('click',login);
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
const horoscopeToggle=$('#horoscopeToggle'),horoscopeContent=$('#horoscopeContent');
horoscopeToggle?.addEventListener('click',()=>{const opening=horoscopeContent.hidden;horoscopeContent.hidden=!opening;horoscopeToggle.setAttribute('aria-expanded',String(opening));horoscopeToggle.innerHTML=opening?'Burç yorumlarını gizle <span>−</span>':'Burç yorumlarını göster <span>＋</span>';if(opening&&!dailyHoroscopeItems.length)loadDailyHoroscopes();});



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
const skyToggle=$('#skyToggle'),skyContent=$('#skyContent');
skyToggle?.addEventListener('click',()=>{const opening=skyContent.hidden;skyContent.hidden=!opening;skyToggle.setAttribute('aria-expanded',String(opening));skyToggle.innerHTML=opening?'Gezegen hareketlerini gizle <span>−</span>':'Gezegen hareketlerini göster <span>＋</span>';if(opening&&!skyContent.dataset.loaded){skyContent.dataset.loaded='true';loadLiveSky();}});
