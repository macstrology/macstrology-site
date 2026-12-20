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
 coffee:{title:'Kahve falı',html:`<p class="modal-lead">Fincanının içini aydınlıkta, mümkünse birkaç açıdan fotoğrafla. Görünen izleri inceleyip geleneksel kahve falı sembolleriyle yorumlayalım.</p><form id="coffeeForm" class="app-form"><label>Fincan fotoğrafın<input id="coffeeImage" name="image" type="file" accept="image/jpeg,image/png,image/webp" required></label><img id="coffeePreview" class="coffee-preview" alt="Yüklenen fincan fotoğrafının önizlemesi" hidden><label>Falının odağı<select name="topic"><option>Genel</option><option>Aşk ve ilişkiler</option><option>İş ve kariyer</option><option>Para ve bereket</option></select></label><button class="gold-btn" id="coffeeSubmit" type="submit">Fincanımı yorumla ☾</button></form><div id="coffeeResult" aria-live="polite"></div><p class="form-note">Daha net fotoğraflar daha iyi sembol analizi sağlar. Yorumlar geleneksel kahve falı sembollerine dayanır; kesin gelecek bilgisi değildir.</p>`},
 tarot:{title:'Tarot yolculuğu',html:`<p class="modal-lead">Aklındaki niyeti belirle. 78 kartlık desteden üç kart seçerek geçmiş, şimdi ve olası yön açılımını keşfet.</p><form id="tarotIntent" class="app-form"><label>Hangi konuda açılım istiyorsun?<select id="tarotTopic"><option>Aşk ve ilişkiler</option><option>İş ve kariyer</option><option>Para ve bereket</option><option>Kişisel yolculuk</option><option>Genel</option></select></label><label>Niyetin veya sorun (isteğe bağlı)<textarea id="tarotQuestion" rows="2" maxlength="240" placeholder="Aklındaki soruyu kısaca yaz..."></textarea></label><p class="form-note">Sorun yalnızca bu açılımı yorumlamak için kullanılır; kesin gelecek veya değişmez kader vaadi verilmez.</p></form><p class="form-note" id="tarotPickStatus">78 kapalı kart arasından kendi seçtiğin üç karta dokun. Seçim sıran Geçmiş, Şimdi ve Olası yön olacak.</p><div class="tarot-grid">${Array.from({length:78},(_,i)=>`<button type="button" class="tarot-card" data-deck-index="${i}" aria-label="${i+1}. kapalı tarot kartı"><span>✦</span><b>${String(i+1).padStart(2,'0')}</b><small>Seç</small></button>`).join('')}</div><div id="tarotResult" aria-live="polite"></div>`},
 durugoru:{title:'Duru görü',html:`<p class="modal-lead">Bir konu seç; sana düşünmek için sembolik bir mesaj sunalım.</p><form id="intuitionForm" class="app-form"><label>Hangi konuda düşünmek istiyorsun?<select><option>Aşk ve ilişkiler</option><option>Kariyer ve hedefler</option><option>Kişisel gelişim</option><option>Genel enerji</option></select></label><label>Sorun (isteğe bağlı)<textarea rows="3" placeholder="Aklından geçen soruyu yaz..."></textarea></label><button class="gold-btn">Sembolik mesajımı al</button></form><div id="intuitionResult"></div><p class="form-note">Duru görü bilimsel olarak doğrulanmış bir tahmin yöntemi değildir; içerik öz değerlendirme amaçlıdır.</p>`},
 yildizname:{title:'Kişisel Yıldızname',html:`<p class="modal-lead">Doğduğun anın gökyüzünü Swiss Ephemeris ile hesaplayalım. Doğum bilgilerin bu hesaplama için kullanılır; kayıt altına alınmaz.</p><form id="starForm" class="app-form"><label>Adın ve soyadın<input name="name" required maxlength="80" placeholder="Adın ve soyadın"></label><label>Doğum tarihin<input name="date" type="date" required></label><label>Doğum saatin<input name="time" type="time" required></label><label>Doğum şehrin<select name="city" required><option value="">Şehir seç</option><option value="37.9144,40.2306">Diyarbakır</option><option value="41.0082,28.9784">İstanbul</option><option value="39.9334,32.8597">Ankara</option><option value="38.4237,27.1428">İzmir</option><option value="36.8969,30.7133">Antalya</option><option value="40.1885,29.0610">Bursa</option><option value="37.0662,37.3833">Gaziantep</option><option value="37.0000,35.3213">Adana</option><option value="38.7312,35.4787">Kayseri</option><option value="37.7648,30.5566">Isparta</option><option value="39.7667,30.5256">Eskişehir</option><option value="40.7654,29.9408">Kocaeli</option><option value="41.2867,36.3300">Samsun</option><option value="40.9128,38.3895">Giresun</option><option value="40.1553,26.4142">Çanakkale</option><option value="39.6484,27.8826">Balıkesir</option><option value="38.3554,38.3335">Malatya</option><option value="37.9250,40.2110">Şanlıurfa</option><option value="39.7191,43.0503">Van</option><option value="39.9055,41.2658">Erzurum</option></select></label><label>Yıldızname odağı<select name="topic"><option>Genel yaşam</option><option>Aşk ve ilişkiler</option><option>İş ve kariyer</option><option>Para ve kaynaklar</option><option>Kişisel gelişim</option></select></label><button class="gold-btn" id="starSubmit" type="submit">Doğum haritamı hesapla ✦</button></form><div id="starResult" aria-live="polite"></div><p class="form-note">Hesaplama gerçek astronomik gezegen konumlarına dayanır. Astrolojik anlamlar geleneksel sembolik yorumlardır; bilimsel gelecek tahmini değildir. Doğum saati doğru değilse yükselen ve evler de doğru olmayabilir.</p>`},
 spirituel:{title:'Spiritüel yaşam',html:`<p class="modal-lead">Kendine ayıracağın küçük bir mola seç.</p><div class="choice-list"><button data-practice="nefes"><span>☾</span><b>3 dakikalık nefes molası</b><small>Ritmini yavaşlat, ana dön.</small></button><button data-practice="meditasyon"><span>✧</span><b>Günlük farkındalık</b><small>Bugün neye alan açmak istiyorsun?</small></button><button data-practice="gunluk"><span>✎</span><b>Ay günlüğü</b><small>Duygularını birkaç cümleyle yaz.</small></button></div><div id="practiceResult"></div>`}
};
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
      const result=document.createElement('div');result.className='result-card';
      const label=document.createElement('span');label.textContent=positions[drawn.length-1];
      const title=document.createElement('strong');title.textContent=card.name;
      const meaning=document.createElement('p');meaning.textContent=card.meaning;
      const advice=document.createElement('p');advice.textContent=card.advice;
      const context=document.createElement('p');context.textContent='Açılım odağı: '+topic+(question?' · Niyetin: '+question:'');
      result.append(label,title,meaning,advice,context);$('#tarotResult').append(result);
      if(drawn.length===3){
        const note=document.createElement('div');note.className='result-card';
        const summaryTitle=document.createElement('strong');summaryTitle.textContent='Üç kartın ortak mesajı';
        const summary=document.createElement('p');summary.textContent='Bu açılım '+topic.toLocaleLowerCase('tr-TR')+' alanında geçmişten taşıdığın temayı, şu anki yaklaşımını ve değerlendirebileceğin olası yönü birlikte düşünmeye davet ediyor. '+(question?'Niyetin — “'+question+'” — için kartların ortak önerisi, acele karar vermeden mevcut koşulları ve kendi seçme gücünü birlikte değerlendirmek.':'Kartların ortak önerisi, acele karar vermeden mevcut koşulları ve kendi seçme gücünü birlikte değerlendirmek.');
        const caveat=document.createElement('small');caveat.textContent='Tarot geleneğine dayalı sembolik yorumdur; kesin gelecek bilgisi veya değişmez kader hükmü değildir.';
        note.append(summaryTitle,summary,caveat);
        $('#tarotResult').append(note);
        const again=document.createElement('button');again.className='gold-btn';again.textContent='Yeni açılım yap';again.addEventListener('click',()=>openModule('tarot'));$('#tarotResult').append(again);
      }
    });
  });
}

function bindCoffeeReading(){
  const form=$('#coffeeForm');
  const fileInput=$('#coffeeImage');
  const preview=$('#coffeePreview');
  fileInput.addEventListener('change',()=>{
    const file=fileInput.files?.[0];
    if(!file){preview.hidden=true;preview.removeAttribute('src');return;}
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)){notify('Lütfen JPG, PNG veya WEBP fotoğrafı seç.');fileInput.value='';preview.hidden=true;return;}
    if(file.size>8*1024*1024){notify('Fotoğraf en fazla 8 MB olabilir.');fileInput.value='';preview.hidden=true;return;}
    preview.src=URL.createObjectURL(file);preview.hidden=false;
  });
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const file=fileInput.files?.[0];
    if(!file){notify('Önce fincan fotoğrafını seç.');return;}
    const button=$('#coffeeSubmit');
    const result=$('#coffeeResult');
    button.disabled=true;button.textContent='Fincanın inceleniyor…';
    result.innerHTML='<div class="result-card"><strong>Fincanındaki izler inceleniyor</strong><p>Fotoğraf analiz ediliyor; biraz sürebilir.</p></div>';
    const data=new FormData(form);
    try{
      const response=await fetch('https://macstrology-site.onrender.com/api/coffee/reading',{method:'POST',body:data});
      const payload=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(payload.detail||'Fal yorumu şu anda oluşturulamadı.');
      result.innerHTML='';
      const card=document.createElement('div');card.className='result-card coffee-reading';
      const title=document.createElement('strong');title.textContent='Fincanının yorumu';
      const body=document.createElement('div');body.className='coffee-reading-text';body.textContent=payload.reading;
      const note=document.createElement('small');note.textContent=payload.notice||'Geleneksel sembolik kahve falı yorumu.';
      card.append(title,body,note);result.append(card);
    }catch(error){
      result.innerHTML='';
      const card=document.createElement('div');card.className='result-card';
      const title=document.createElement('strong');title.textContent='Yorum alınamadı';
      const message=document.createElement('p');message.textContent=error.message;
      card.append(title,message);result.append(card);
    }finally{
      button.disabled=false;button.textContent='Fincanımı yorumla ☾';
    }
  });
}
function bindStarChart(){
 const form=$('#starForm');
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  const data=new FormData(form), name=String(data.get('name')||'').trim(), city=String(data.get('city')||'');
  const [latitude,longitude]=city.split(',').map(Number);
  const localDate=new Date(String(data.get('date'))+'T'+String(data.get('time'))+':00');
  if(!name||!Number.isFinite(latitude)||!Number.isFinite(longitude)||Number.isNaN(localDate.getTime())){notify('Lütfen tüm doğum bilgilerini kontrol et.');return;}
  const button=$('#starSubmit'), result=$('#starResult'), topic=String(data.get('topic'));
  button.disabled=true;button.textContent='Gökyüzün hesaplanıyor…';
  result.innerHTML='<div class="result-card"><strong>Doğum anının gökyüzü hesaplanıyor</strong><p>Swiss Ephemeris gezegen konumlarını ve evlerini hesaplıyor…</p></div>';
  try{
   const response=await fetch('https://macstrology-site.onrender.com/api/chart',{method:'POST',headers:{'Accept':'application/json','Content-Type':'application/json'},body:JSON.stringify({birth_datetime:localDate.toISOString(),latitude,longitude,house_system:'P'})});
   const payload=await response.json();
   if(!response.ok)throw new Error(payload.detail||'Doğum haritası hesaplanamadı.');
   const planets=payload.planets||{}, labels={sun:'Güneş',moon:'Ay',mercury:'Merkür',venus:'Venüs',mars:'Mars',jupiter:'Jüpiter',saturn:'Satürn',uranus:'Uranüs',neptune:'Neptün',pluto:'Plüton'};
   const focusMap={'Genel yaşam':['sun','moon','asc'],'Aşk ve ilişkiler':['venus','moon','mars'],'İş ve kariyer':['sun','saturn','jupiter'],'Para ve kaynaklar':['venus','jupiter','saturn'],'Kişisel gelişim':['moon','mercury','jupiter']};
   const focus=(focusMap[topic]||focusMap['Genel yaşam']).filter(k=>k==='asc'||planets[k]);
   const signMeaning={'Koç':'inisiyatif ve cesaret','Boğa':'istikrar ve güven','İkizler':'merak ve iletişim','Yengeç':'aidiyet ve duygusal güven','Aslan':'yaratıcılık ve kendini ifade','Başak':'analiz ve düzen','Terazi':'denge ve ilişkiler','Akrep':'derinlik ve dönüşüm','Yay':'keşif ve öğrenme','Oğlak':'sorumluluk ve hedefler','Kova':'özgünlük ve topluluk','Balık':'sezgi ve hayal gücü'};
   const card=document.createElement('div');card.className='result-card';
   const heading=document.createElement('h3');heading.textContent=name+' · Kişisel yıldızname';
   const intro=document.createElement('p');intro.textContent='Doğum anı: '+localDate.toLocaleString('tr-TR')+'. Hesaplama: Swiss Ephemeris 3 · Tropikal zodyak · Placidus ev sistemi.';
   const asc=document.createElement('p');asc.textContent='Yükselen: '+payload.ascendant.sign+' '+payload.ascendant.degree+'°'+payload.ascendant.minute+'′. Bu yerleşim astrolojik gelenekte dış dünyaya yaklaşım ve ilk izlenimlerle ilişkilendirilir.';
   const mc=document.createElement('p');mc.textContent='Tepe noktası (MC): '+payload.midheaven.sign+' '+payload.midheaven.degree+'°'+payload.midheaven.minute+'′.';
   const list=document.createElement('div');list.className='planet-list';
   Object.entries(labels).forEach(([key,label])=>{const p=planets[key];if(!p)return;const row=document.createElement('p');row.textContent=label+': '+p.sign+' '+p.degree+'°'+p.minute+'′'+(p.retrograde?' · Retro');list.append(row);});
   const focusTitle=document.createElement('h4');focusTitle.textContent=topic+' odağı';
   const focusText=document.createElement('p');focusText.textContent=focus.map(k=>{if(k==='asc')return 'Yükselen '+payload.ascendant.sign+', '+(signMeaning[payload.ascendant.sign]||'kişisel ifade')+' temasını vurgular.';const p=planets[k];return labels[k]+' '+p.sign+' burcunda; '+(signMeaning[p.sign]||'kişisel temalar')+' sembolizmiyle yorumlanır.';}).join(' ');
   const note=document.createElement('small');note.textContent='Gezegen konumları astronomik hesaplamadır. Bunlara yüklenen kişilik ve yaşam temaları geleneksel astrolojik yorumdur; kesinlik veya gelecek garantisi taşımaz.';
   card.append(heading,intro,asc,mc,focusTitle,focusText,list,note);
   result.replaceChildren(card);
  }catch(error){const card=document.createElement('div');card.className='result-card';const h=document.createElement('strong');h.textContent='Hesaplama tamamlanamadı';const p=document.createElement('p');p.textContent=error.message;card.append(h,p);result.replaceChildren(card);}
  finally{button.disabled=false;button.textContent='Doğum haritamı hesapla ✦';}
 });
}
function openModule(key){if(key==='birth'){birth();return;}const m=modules[key];if(!m)return;openModal(m.title,m.html);if(key==='tarot')bindTarotCards();
if(key==='coffee')bindCoffeeReading();
if(key==='yildizname')bindStarChart();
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
