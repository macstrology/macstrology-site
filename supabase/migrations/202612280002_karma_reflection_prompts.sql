-- MACstrology Karma & Döngü: adult-oriented reflection prompt library
-- Safe additive seed: existing user records and policies are untouched.
insert into public.daily_questions (question_text, category, language, active) values
('Bir ilişkinde hangi ihtiyacını dile getirmekten kaçındın?','love','tr',true),
('Birine yakın kalmak için kendinden ne kadar ödün verdin?','love','tr',true),
('Son zamanlarda hangi sınırını yeniden çizmen gerekti?','love','tr',true),
('Bir konuşmada söylemek isteyip içinde tuttuğun şey neydi?','love','tr',true),
('Sana iyi gelmeyen bir ilişki alışkanlığını fark ettin mi?','love','tr',true),
('Bugün emeğinin görünür olması için neye ihtiyaç duydun?','career','tr',true),
('İş veya para konusunda ertelediğin hangi karar zihninde yer kaplıyor?','career','tr',true),
('Başarı tanımın şu an gerçekten sana mı ait?','career','tr',true),
('Hangi konuda daha fazlasını üstlenip karşılığını istemedin?','career','tr',true),
('Bugün enerjini tüketen şey işin kendisi miydi, belirsizlik miydi?','career','tr',true),
('Son günlerde adını koymakta zorlandığın duygu ne?','mood','tr',true),
('Bir olayın sende bıraktığı etki, olayın kendisinden daha uzun sürdü mü?','mood','tr',true),
('Bugün kendine karşı hangi konuda daha anlayışlı olabilirdin?','mood','tr',true),
('Yorgunluğunu dinlenerek mi, oyalanarak mı geçirmeye çalıştın?','mood','tr',true),
('Şu sıralar kontrol etmeye çalıştığın ama kontrolünde olmayan şey ne?','mood','tr',true),
('Kendine verdiğin hangi sözü yeniden hatırlaman gerekiyor?','motivation','tr',true),
('Bir hedefi gerçekten istediğin için mi, senden beklendiği için mi sürdürüyor olabilirsin?','motivation','tr',true),
('Başlamak için kusursuz zamanı beklediğin bir konu var mı?','motivation','tr',true),
('Bugün kendin için yaptığın küçük ama önemli seçim neydi?','motivation','tr',true),
('Hangi alışkanlığın artık hayatındaki kişiye uymuyor?','motivation','tr',true),
('Son bir haftada tekrar ettiğini fark ettiğin düşünce veya davranış ne?','astrology','tr',true),
('Bir gökyüzü yorumunu kendi deneyiminle karşılaştırırken hangi somut olayı gözlemledin?','astrology','tr',true),
('Bu dönemde hayatında kapanan veya yeniden gündeme gelen konu ne?','astrology','tr',true),
('Bir döngünün tekrar ettiğini düşünüyorsan, bu kez sen neyi farklı yaptın?','astrology','tr',true),
('Bugün yaşadığın bir olay sana hangi eski alışkanlığını hatırlattı?','astrology','tr',true)
on conflict (question_text, language) do nothing;
-- Retire the initial yes/no-style prompts from the active rotation.
-- Historical answers remain intact and can still be read from the journal.
update public.daily_questions
set active = false
where language = 'tr'
  and question_text in (
    'Bugün bir ilişkinde kendini açıkça ifade edebildin mi?',
    'Birinden beklediğin ilgiyi alamadığında bunu kendinle ilgili yorumladın mı?',
    'Bugün bir ilişkide sınırını koruyabildin mi?',
    'Aklındaki kişiyle iletişim kurma isteğin gün içinde değişti mi?',
    'Bugün iş veya kariyerinle ilgili somut bir adım attın mı?',
    'Maddi bir konuda planına sadık kalabildin mi?',
    'İş hayatında ertelediğin bir konuşmayı düşündün mü?',
    'Bugün emeğinin karşılığını aldığını hissettin mi?',
    'Bugün duygusal olarak kendini nasıl hissettiğini fark ettin mi?',
    'Gün içinde seni zorlayan bir duygu yaşadın mı?',
    'Bugün kendine dinlenmek için alan açabildin mi?',
    'Bir olayın ruh hâlini beklediğinden fazla etkilediğini fark ettin mi?',
    'Bugün kendin için küçük de olsa bir hedef tamamladın mı?',
    'Ertelediğin bir işi başlatmak için ilk adımı attın mı?',
    'Bugün kendine verdiğin bir sözü tuttun mu?',
    'Bugün yeni bir şey öğrenmek veya denemek için istek duydun mu?',
    'Bugün gökyüzü veya Ay döngüsü içeriklerinden biri üzerine düşünmene neden oldu mu?',
    'Bugün bir astroloji yorumunu kendi deneyiminle karşılaştırdın mı?',
    'Bugün yaşadığın bir olayı farklı bir açıdan değerlendirmene yardımcı olan bir farkındalık yaşadın mı?',
    'Bugün kendini tekrar eden bir davranış döngüsünü fark ettin mi?'
  );