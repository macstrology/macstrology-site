(() => {
  const SUPABASE_URL = 'https://kpfzadgnybmqjjcpndfa.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_ear2C0EsPRWAkUjH0YEEyQ_zf5v1B2W';
  const db = window.macstrologySupabase || window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const root = document.getElementById('karmaJournal');
  if (!root) return;
  const categories = ['love','career','mood','motivation','astrology'];
  const labels = {love:'Aşk & ilişkiler',career:'Kariyer & para',mood:'Duygular',motivation:'Motivasyon',astrology:'Gökyüzü & farkındalık'};
  const icons = {love:'♡',career:'✧',mood:'☾',motivation:'✦',astrology:'☼'};
  const today = () => new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const shiftDate = (iso, delta) => { const d=new Date(iso+'T12:00:00Z'); d.setUTCDate(d.getUTCDate()+delta); return d.toISOString().slice(0,10); };
  let user=null, questions=[], entries=[], selectedDate=today(), activeQuestion=null;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const shell = () => {
    root.innerHTML = '<div class="karma-layout"><div class="karma-main"><div class="karma-kicker">KENDİ DÖNGÜLERİNİ TANI</div><h2>Karma <em>& Döngü</em></h2><p class="karma-lead">Her gün tek bir küçük soru. Bir ayın sonunda kendine dair daha net bir resim.</p><div id="karmaQuestion" class="karma-question"></div></div><aside class="karma-aside"><div class="karma-orbit">☾</div><span>30 GÜNLÜK YOLCULUK</span><strong id="karmaCount">0 / 30 gün</strong><p>Burada amaç iyi ya da kötü günleri puanlamak değil; kendi deneyimini fark etmek.</p></aside></div><div class="karma-history"><div class="karma-history-head"><div><span class="karma-kicker">KENDİ NOTLARIN</span><h3>Son 30 gün</h3></div><span class="karma-private">🔒 Yalnızca sen görebilirsin</span></div><div id="karmaCalendar" class="karma-calendar"></div><div id="karmaDetail" class="karma-detail"></div><div id="karmaSummary" class="karma-summary"></div></div>';
  };
  function renderQuestion(editEntry=null){
    const target=document.getElementById('karmaQuestion');
    if(!user){target.innerHTML='<div class="karma-empty"><strong>Bu yolculuk sana özel.</strong><p>Günlük cevaplarını ve notlarını saklamak için önce hesabına giriş yap.</p><button class="gold-btn" id="karmaLogin">Giriş yap / Üye ol</button></div>';document.getElementById('karmaLogin').onclick=()=>document.getElementById('loginBtn')?.click();return;}
    const targetDate=editEntry?.local_date || today();
    const saved=editEntry || entries.find(x=>x.local_date===targetDate);
    if(!activeQuestion && !saved){target.innerHTML='<div class="karma-empty">Bugünün sorusu yüklenemedi. Biraz sonra tekrar dene.</div>';return;}
    const q=saved?.question || activeQuestion;
    const current=saved || null;
    target.innerHTML='<div class="karma-question-meta"><span>'+icons[q.category]+' '+labels[q.category]+'</span><span>'+new Date(targetDate+'T12:00:00').toLocaleDateString('tr-TR',{day:'numeric',month:'long'})+'</span></div><h3>'+esc(q.question_text)+'</h3><p class="karma-prompt">Bugünkü deneyimini en iyi anlatan seçeneği işaretle.</p><div class="karma-answers">'+[['yes','Evet'],['partial','Kısmen'],['no','Hayır']].map(([v,t])=>'<button type="button" data-answer="'+v+'" class="'+(current?.answer===v?'chosen':'')+'">'+t+'</button>').join('')+'</div><label class="karma-note-label">Kendine not (isteğe bağlı)<textarea id="karmaNote" maxlength="1000" placeholder="Bugün aklında kalan bir şey var mı?">'+esc(current?.note||'')+'</textarea></label><div class="karma-actions"><button class="gold-btn" id="karmaSave">'+(current?'Değişiklikleri kaydet':'Günün cevabını kaydet')+'</button><small>İstersen bugün cevap vermeden geçebilirsin.</small></div><p id="karmaMessage" class="karma-message" aria-live="polite"></p>';
    let answer=current?.answer||'';
    target.querySelectorAll('[data-answer]').forEach(btn=>btn.addEventListener('click',()=>{answer=btn.dataset.answer;target.querySelectorAll('[data-answer]').forEach(x=>x.classList.toggle('chosen',x===btn));}));
    document.getElementById('karmaSave').onclick=async()=>{
      if(!answer){document.getElementById('karmaMessage').textContent='Önce bir seçenek belirle.';return;}
      const note=document.getElementById('karmaNote').value.trim();
      const payload={user_id:user.id,question_id:q.id,local_date:targetDate,answer,note:note||null};
      const result=current
        ? await db.from('daily_feedback').update({answer,note:payload.note,updated_at:new Date().toISOString()}).eq('id',current.id).select().single()
        : await db.from('daily_feedback').insert(payload).select().single();
      if(result.error){document.getElementById('karmaMessage').textContent='Kaydedilemedi: '+result.error.message;return;}
      await loadEntries();document.getElementById('karmaMessage').textContent='Kaydın güncellendi. Kendine ayırdığın bu an için teşekkürler.';
    };
  }
  function renderCalendar(){
    const cal=document.getElementById('karmaCalendar');
    const start=shiftDate(today(),-29);
    const days=Array.from({length:30},(_,i)=>shiftDate(start,i));
    cal.innerHTML=days.map(day=>{
      const entry=entries.find(x=>x.local_date===day);
      const active=day===selectedDate?' selected':'';
      const mark=entry?'<i>✦</i>':'<i class="empty-dot"></i>';
      return '<button type="button" class="karma-day'+active+'" data-date="'+day+'" aria-label="'+day+(entry?' cevaplandı':' cevap yok')+'"><span>'+new Date(day+'T12:00:00').getDate()+'</span>'+mark+'</button>';
    }).join('');
    cal.querySelectorAll('[data-date]').forEach(btn=>btn.onclick=()=>{selectedDate=btn.dataset.date;renderCalendar();renderDetail();});
    document.getElementById('karmaCount').textContent=entries.length+' / 30 gün';
  }
  function renderDetail(){
    const target=document.getElementById('karmaDetail');
    const entry=entries.find(x=>x.local_date===selectedDate);
    if(!entry){target.innerHTML='<p class="karma-no-entry">'+selectedDate+' için kayıt yok. Cevap vermediğin günler olumsuz olarak değerlendirilmez.</p>';return;}
    const answerLabel={yes:'Evet',partial:'Kısmen',no:'Hayır'}[entry.answer];
    target.innerHTML='<div class="karma-detail-top"><span>'+labels[entry.question.category]+'</span><span>'+answerLabel+'</span></div><h4>'+esc(entry.question.question_text)+'</h4>'+(entry.note?'<p>'+esc(entry.note)+'</p>':'<p class="karma-no-entry">Bu gün için not eklenmemiş.</p>')+'<div class="karma-detail-actions"><button type="button" id="karmaEdit">Düzenle</button><button type="button" id="karmaDelete">Kaydı sil</button></div>';
    document.getElementById('karmaEdit').onclick=()=>{renderQuestion(entry);document.getElementById('karmaQuestion').scrollIntoView({behavior:'smooth',block:'center'});};
    document.getElementById('karmaDelete').onclick=async()=>{if(!confirm('Bu günlük kaydı silinsin mi?'))return;const {error}=await db.from('daily_feedback').delete().eq('id',entry.id);if(error){alert('Kayıt silinemedi: '+error.message);return;}await loadEntries();renderDetail();};
  }
  function renderSummary(){
    const counts=categories.map(category=>({category,count:entries.filter(x=>x.question.category===category).length})).filter(x=>x.count);
    const total=entries.length;
    document.getElementById('karmaSummary').innerHTML='<div><span class="karma-kicker">AYIN KÜÇÜK ÖZETİ</span><h3>'+total+' günlük kayıt</h3><p>En çok not tuttuğun alanlar. Bu sayılar yalnızca kendi cevaplarının dağılımını gösterir; astrolojik neden-sonuç veya gelecek tahmini değildir.</p></div><div class="karma-category-list">'+(counts.length?counts.map(x=>'<div><span>'+icons[x.category]+' '+labels[x.category]+'</span><b>'+x.count+'</b></div>').join(''):'<p>Özet oluşması için birkaç günlük kayıt eklemen yeterli.</p>')+'</div>';
  }
  async function loadEntries(){
    const {data,error}=await db.from('daily_feedback').select('id,question_id,local_date,answer,note,created_at,updated_at,daily_questions(id,question_text,category)').eq('user_id',user.id).gte('local_date',shiftDate(today(),-29)).lte('local_date',today()).order('local_date',{ascending:true});
    if(error){document.getElementById('karmaQuestion').innerHTML='<div class="karma-empty">Kayıtlar yüklenemedi: '+esc(error.message)+'</div>';return;}
    entries=(data||[]).map(x=>({...x,question:x.daily_questions}));renderQuestion();renderCalendar();renderDetail();renderSummary();
  }
  async function load(){
    shell();
    const {data:{session}}=await db.auth.getSession();user=session?.user||null;
    if(!user){renderQuestion();return;}
    const {data:all,error}=await db.from('daily_questions').select('id,question_text,category').eq('active',true).eq('language','tr');
    if(error||!all?.length){document.getElementById('karmaQuestion').innerHTML='<div class="karma-empty">Günlük sorular henüz hazır değil. Supabase SQL migration uygulanmalı.</div>';return;}
    questions=all;
    await loadEntries();
    if(entries.some(x=>x.local_date===today()))return;
    const dayNumber=Math.floor(new Date(today()+'T00:00:00Z').getTime()/86400000);
    const category=categories[(dayNumber+1)%categories.length];
    const pool=questions.filter(q=>q.category===category);
    activeQuestion=pool[dayNumber%pool.length];
    renderQuestion();
  }
  db.auth.onAuthStateChange((_event, session)=>{ user=session?.user||null; queueMicrotask(()=>load().catch(error=>{root.innerHTML='<p class="karma-empty">Günlük alan yüklenemedi: '+esc(error.message)+'</p>';})); });
  load().catch(error=>{root.innerHTML='<p class="karma-empty">Günlük alan yüklenemedi: '+esc(error.message)+'</p>';});
})();