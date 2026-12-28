(() => {
  const SUPABASE_URL='https://kpfzadgnybmqjjcpndfa.supabase.co';
  const SUPABASE_KEY='sb_publishable_ear2C0EsPRWAkUjH0YEEyQ_zf5v1B2W';
  const db=window.macstrologySupabase||window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
  const root=document.getElementById('karmaJournal'); if(!root)return;
  const categories=['love','career','mood','motivation','astrology'];
  const labels={love:'İlişkiler & sınırlar',career:'Kariyer & maddi hayat',mood:'Duygusal dünya',motivation:'Kendinle ilişkin',astrology:'Döngüler & farkındalık'};
  const icons={love:'♡',career:'✧',mood:'☾',motivation:'✦',astrology:'☼'};
  const choices={
    love:[['yes','Sınırımı korudum'],['partial','Kendimi ifade etmekte zorlandım'],['no','Kendi ihtiyacımı geri plana attım']],
    career:[['yes','Emeğimin karşılığını gördüm'],['partial','Bir kısmını alabildim'],['no','Karşılığını alamadım']],
    mood:[['yes','Duygumu fark edip alan açtım'],['partial','Ne hissettiğimi anlamaya çalıştım'],['no','Duygumun içinde kayboldum']],
    motivation:[['yes','Kendim için adım attım'],['partial','Niyet ettim ama tamamlayamadım'],['no','Bugün kendime alan açamadım']],
    astrology:[['yes','Tekrarlayan bir örüntüyü fark ettim'],['partial','Bir bağlantı olabileceğini düşündüm'],['no','Bugün belirgin bir şey fark etmedim']]
  };
  const followups={
    love:'Bir sonraki benzer durumda ihtiyacını daha açık ifade etmek için ne söylemek isterdin?',
    career:'Emeğinin ve beklentinin daha dengeli olması için atabileceğin en gerçekçi adım ne?',
    mood:'Bu duygunun sana anlatmaya çalıştığı ihtiyacın ne olabilir?',
    motivation:'Yarın bunu kolaylaştıracak, 10 dakikadan kısa hangi adımı atabilirsin?',
    astrology:'Bu farkındalık günlük hayatında hangi somut olayla bağlantılıydı?'
  };
  const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const shiftDate=(iso,delta)=>{const d=new Date(iso+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+delta);return d.toISOString().slice(0,10);};
  const dateLabel=iso=>new Date(iso+'T12:00:00').toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'});
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let user=null,questions=[],entries=[],selectedDate=today(),activeQuestion=null;
  const entryFor=day=>entries.find(x=>x.local_date===day);
  function shell(){
    root.innerHTML='<div class="karma-layout"><div class="karma-main"><div class="karma-kicker">KENDİNE AYIRDIĞIN ALAN</div><h2>Karma <em>& Döngü</em></h2><p class="karma-lead">Bir dakikalık dürüstlük. Biraz mesafe. Kendinle ilgili daha sahici bir farkındalık.</p><div id="karmaQuestion" class="karma-question"></div></div><aside class="karma-aside"><div class="karma-orbit">☾</div><span>SON 30 GÜNLÜK YOLCULUK</span><strong id="karmaCount">0 / 30 gün</strong><p>Burada başarı puanı yok. Sadece kendi deneyimlerine daha yakından bakmak var.</p><div id="karmaStreak" class="karma-streak"></div></aside></div><div class="karma-history"><div class="karma-history-head"><div><span class="karma-kicker">KENDİ KAYITLARIN</span><h3>Son 30 gün</h3></div><span class="karma-private">🔒 Yalnızca sen görebilirsin</span></div><div id="karmaCalendar" class="karma-calendar"></div><div id="karmaDetail" class="karma-detail"></div><div id="karmaSummary" class="karma-summary"></div></div>';
  }
  function renderQuestion(editEntry=null){
    const target=document.getElementById('karmaQuestion'); if(!target)return;
    if(!user){target.innerHTML='<div class="karma-empty"><strong>Bu alan sana özel.</strong><p>Kişisel kayıtlarını görmek ve saklamak için hesabına giriş yap.</p><button class="gold-btn" id="karmaLogin">Giriş yap / Üye ol</button></div>';document.getElementById('karmaLogin').onclick=()=>document.getElementById('loginBtn')?.click();return;}
    const targetDate=editEntry?.local_date||today(),saved=editEntry||entryFor(targetDate),q=saved?.question||activeQuestion;
    if(!q){target.innerHTML='<div class="karma-empty">Bugünün içgörüsü hazırlanıyor. Biraz sonra yeniden dene.</div>';return;}
    const opts=choices[q.category]||choices.mood,answer=saved?.answer||'';
    target.innerHTML='<div class="karma-question-meta"><span>'+icons[q.category]+' '+labels[q.category]+'</span><span>'+dateLabel(targetDate)+'</span></div><div class="karma-day-label">'+(saved?'KAYDIN':'BUGÜNÜN DÜŞÜNCESİ')+'</div><h3>'+esc(q.question_text)+'</h3><p class="karma-prompt">Doğru cevap arama. Bugünkü deneyimine en yakın olanı seç.</p><div class="karma-answers karma-reflection-answers">'+opts.map(([v,t])=>'<button type="button" data-answer="'+v+'" class="'+(answer===v?'chosen':'')+'">'+t+'</button>').join('')+'</div><div class="karma-followup"><span>✧ BİR ADIM DAHA DERİNE</span><p>'+followups[q.category]+'</p></div><label class="karma-note-label">Kendine not <small>İstersen yalnızca kendin için birkaç cümle bırak.</small><textarea id="karmaNote" maxlength="1000" placeholder="Bugün ne oldu, sende ne bıraktı?">'+esc(saved?.note||'')+'</textarea></label><div class="karma-actions"><button class="gold-btn" id="karmaSave">'+(saved?'Kaydı güncelle':'Bugünü kendime not et')+'</button><small>Paylaşılmaz. Cevap vermediğin günler boş kalır; olumsuz sayılmaz.</small></div><p id="karmaMessage" class="karma-message" aria-live="polite"></p>';
    target.querySelectorAll('[data-answer]').forEach(btn=>btn.addEventListener('click',()=>{target.querySelectorAll('[data-answer]').forEach(x=>x.classList.toggle('chosen',x===btn));}));
    document.getElementById('karmaSave').onclick=async()=>{
      const selected=target.querySelector('[data-answer].chosen')?.dataset.answer;
      if(!selected){document.getElementById('karmaMessage').textContent='Sana en yakın gelen ifadeyi seçebilirsin.';return;}
      const note=document.getElementById('karmaNote').value.trim(),payload={user_id:user.id,question_id:q.id,local_date:targetDate,answer:selected,note:note||null};
      const result=saved?await db.from('daily_feedback').update({answer:selected,note:payload.note,updated_at:new Date().toISOString()}).eq('id',saved.id).select().single():await db.from('daily_feedback').insert(payload).select().single();
      if(result.error){document.getElementById('karmaMessage').textContent='Kaydedilemedi: '+result.error.message;return;}
      selectedDate=targetDate;await loadEntries();document.getElementById('karmaMessage').textContent='Bugün kendin için bir alan açtın. Kaydın yalnızca sana ait.';document.getElementById('karmaQuestion').scrollIntoView({behavior:'smooth',block:'nearest'});
    };
  }
  function renderCalendar(){
    const cal=document.getElementById('karmaCalendar');if(!cal)return;
    const start=shiftDate(today(),-29),days=Array.from({length:30},(_,i)=>shiftDate(start,i));
    cal.innerHTML=days.map(day=>{const entry=entryFor(day);return '<button type="button" class="karma-day'+(day===selectedDate?' selected':'')+(entry?' has-entry':'')+'" data-date="'+day+'" aria-label="'+day+(entry?' kayıt var':' kayıt yok')+'"><span>'+new Date(day+'T12:00:00').getDate()+'</span><i>'+(entry?'✦':'·')+'</i></button>';}).join('');
    cal.querySelectorAll('[data-date]').forEach(btn=>btn.onclick=()=>{selectedDate=btn.dataset.date;renderCalendar();renderDetail();});
    document.getElementById('karmaCount').textContent=entries.length+' / 30 gün';
    const recent=entries.filter(x=>x.local_date>=shiftDate(today(),-6)).length;
    document.getElementById('karmaStreak').textContent=recent?'Son 7 günde '+recent+' kayıt':'Kendi ritminde ilerle';
  }
  function renderDetail(){
    const target=document.getElementById('karmaDetail');if(!target)return;
    const entry=entryFor(selectedDate);
    if(!entry){target.innerHTML='<div class="karma-detail-empty"><span>'+dateLabel(selectedDate)+'</span><p>Bu gün için kayıt yok. Her günü doldurmak zorunda değilsin.</p></div>';return;}
    const label=(choices[entry.question.category]||choices.mood).find(x=>x[0]===entry.answer)?.[1]||entry.answer;
    target.innerHTML='<div class="karma-detail-top"><span>'+labels[entry.question.category]+'</span><span>'+dateLabel(entry.local_date)+'</span></div><h4>'+esc(entry.question.question_text)+'</h4><p class="karma-answer-display">'+esc(label)+'</p>'+(entry.note?'<blockquote>'+esc(entry.note)+'</blockquote>':'<p class="karma-no-entry">Bu kayıt için ayrıca not bırakmamışsın.</p>')+'<div class="karma-detail-actions"><button type="button" id="karmaEdit">Düzenle</button><button type="button" id="karmaDelete">Kaydı sil</button></div>';
    document.getElementById('karmaEdit').onclick=()=>{renderQuestion(entry);document.getElementById('karmaQuestion').scrollIntoView({behavior:'smooth',block:'center'});};
    document.getElementById('karmaDelete').onclick=async()=>{if(!confirm('Bu günlük kayıt kalıcı olarak silinsin mi?'))return;const {error}=await db.from('daily_feedback').delete().eq('id',entry.id);if(error){alert('Kayıt silinemedi: '+error.message);return;}await loadEntries();renderDetail();};
  }
  function renderSummary(){
    const box=document.getElementById('karmaSummary');if(!box)return;
    const total=entries.length,counts=categories.map(category=>({category,count:entries.filter(x=>x.question.category===category).length})).filter(x=>x.count).sort((a,b)=>b.count-a.count);
    const answers={yes:entries.filter(x=>x.answer==='yes').length,partial:entries.filter(x=>x.answer==='partial').length,no:entries.filter(x=>x.answer==='no').length};
    const notes=entries.filter(x=>x.note?.trim()).length,top=counts[0];
    const answerText=total?'<div class="karma-insight-grid"><div><b>'+answers.yes+'</b><span>kendine yakın hissettiğin gün</span></div><div><b>'+answers.partial+'</b><span>arada kaldığın gün</span></div><div><b>'+answers.no+'</b><span>zorlandığın gün</span></div></div>':'';
    box.innerHTML='<div class="karma-summary-copy"><span class="karma-kicker">KENDİNE DAİR NOTLAR</span><h3>'+(total?'Bu ay kendine ayırdığın alan':'Hikâyen yeni başlıyor')+'</h3><p>'+(total?'Şu ana kadar '+total+' günlük kayıt bıraktın ve '+notes+' gün kendi cümlelerini ekledin. Bu sayılar bir başarı puanı değil; dönüp bakabileceğin kişisel izler.':'Birkaç kayıt bıraktığında burada kendi deneyimlerinin küçük bir özeti oluşacak. Hızlanmana gerek yok.')+'</p>'+(top?'<p class="karma-top-theme">En sık kayıt bıraktığın alan: <strong>'+labels[top.category]+'</strong> ('+top.count+' kayıt). Bu, o alanın hayatında daha önemli olduğu anlamına gelmez; yalnızca daha çok kayıt tuttuğunu gösterir.</p>':'')+'</div><div class="karma-summary-data">'+answerText+'<div class="karma-category-list">'+(counts.length?counts.map(x=>'<div><span>'+icons[x.category]+' '+labels[x.category]+'</span><b>'+x.count+'</b></div>').join(''):'<p>Kayıtların geldikçe temaların burada görünecek.</p>')+'</div></div>';
  }
  async function loadEntries(){
    const {data,error}=await db.from('daily_feedback').select('id,question_id,local_date,answer,note,created_at,updated_at,daily_questions(id,question_text,category)').eq('user_id',user.id).gte('local_date',shiftDate(today(),-29)).lte('local_date',today()).order('local_date',{ascending:true});
    if(error){document.getElementById('karmaQuestion').innerHTML='<div class="karma-empty">Kayıtlar yüklenemedi: '+esc(error.message)+'</div>';return;}
    entries=(data||[]).map(x=>({...x,question:x.daily_questions}));renderQuestion();renderCalendar();renderDetail();renderSummary();
  }
  async function load(){
    shell();const {data:{session}}=await db.auth.getSession();user=session?.user||null;
    if(!user){renderQuestion();return;}
    const {data:all,error}=await db.from('daily_questions').select('id,question_text,category').eq('active',true).eq('language','tr');
    if(error||!all?.length){document.getElementById('karmaQuestion').innerHTML='<div class="karma-empty">Günlük içerikler yüklenemedi. Bağlantıyı veya soru havuzunu kontrol et.</div>';return;}
    questions=all;const dayNumber=Math.floor(new Date(today()+'T00:00:00Z').getTime()/86400000);
    const category=categories[(dayNumber+1)%categories.length],pool=questions.filter(q=>q.category===category);
    activeQuestion=pool.length?pool[dayNumber%pool.length]:questions[dayNumber%questions.length];
    await loadEntries();
  }
  db.auth.onAuthStateChange((_event,session)=>{user=session?.user||null;queueMicrotask(()=>load().catch(error=>{root.innerHTML='<p class="karma-empty">Günlük alan yüklenemedi: '+esc(error.message)+'</p>';}));});
  load().catch(error=>{root.innerHTML='<p class="karma-empty">Günlük alan yüklenemedi: '+esc(error.message)+'</p>';});
})();