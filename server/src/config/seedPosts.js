require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./db');
const Post = require('../models/Post');
const User = require('../models/User');

const POSTS = [
  // Teknoloji (3)
  {
    title: 'Yapay Zeka Asistanları İş Dünyasını Nasıl Dönüştürüyor?',
    category: 'Teknoloji',
    imageUrl: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=400&fit=crop',
    content:
      'Yapay zeka destekli asistanlar artık sadece kod yazmakla kalmıyor; müşteri hizmetlerinden pazarlama stratejilerine kadar geniş bir yelpazede kullanılıyor. Şirketler, rutin görevleri otomatikleştirerek çalışanlarının daha yaratıcı işlere odaklanmasını sağlıyor. Özellikle KOBİ\'ler için bu teknoloji, büyük bütçeler olmadan verimlilik artışı sunuyor. Ancak veri güvenliği ve etik kullanım konuları da gündemde. Uzmanlar, yapay zekanın insan iş gücünün yerini almaktan çok onu destekleyeceğini vurguluyor.',
  },
  {
    title: 'Yeni Nesil Bataryalar Elektrikli Araçları 1000 Km\'ye Taşıyor',
    category: 'Teknoloji',
    imageUrl: 'https://images.unsplash.com/photo-1593941707882-a5bba14938ca?w=800&h=400&fit=crop',
    content:
      'Katı hal bataryaları (solid-state) elektrikli araç sektöründe devrim yaratmaya hazırlanıyor. Bu yeni teknoloji, mevcut lityum-iyon bataryalara kıyasla iki kat daha fazla enerji yoğunluğu sunuyor ve şarj sürelerini önemli ölçüde kısaltıyor. Toyota ve Samsung SDI gibi devler, 2027\'ye kadar seri üretime geçmeyi hedefliyor. Sürücüler için menzil kaygısının tarihe karışması bekleniyor. Türkiye\'deki yerli otomobil projeleri de bu gelişmeleri yakından takip ediyor.',
  },
  {
    title: 'Açık Kaynak Yazılımda Türkiye\'nin Yükselen Ekosistemi',
    category: 'Teknoloji',
    imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&h=400&fit=crop',
    content:
      'GitHub\'da Türk geliştiricilerin katkıları son beş yılda üç katına çıktı. Yerli açık kaynak projeler, bulut altyapısından mobil uygulamalara kadar çeşitleniyor. Üniversitelerdeki kod kulüpleri ve hackathon\'lar bu ekosistemin can damarı. Devlet destekli teknoparklar da açık kaynak girişimlere mentorluk sağlıyor. Uzmanlar, açık kaynak deneyiminin genç yazılımcıların kariyer kapılarını açtığını belirtiyor.',
  },
  // Yaşam (3)
  {
    title: 'Minimalist Yaşam: Daha Az Eşyayla Daha Mutlu Olmak',
    category: 'Yaşam',
    imageUrl: 'https://images.unsplash.com/photo-1484101403633-562f891dc29a?w=800&h=400&fit=crop',
    content:
      'Minimalizm sadece az eşyaya sahip olmak değil; hayatınızda gerçekten değer verdiğiniz şeylere odaklanmaktır. Uzmanlar, düzenli bir evin zihinsel berraklığı artırdığını söylüyor. Başlamak için gardırobunuzu gözden geçirin, kullanmadığınız eşyaları bağışlayın ve her yeni alışverişte "gerçekten buna ihtiyacım var mı?" sorusunu sorun. Dijital minimalizm de önemli: gereksiz bildirimleri kapatmak bile günlük stresi azaltabilir.',
  },
  {
    title: 'Evde Bitki Yetiştirmenin 5 Kolay Yolu',
    category: 'Yaşam',
    imageUrl: 'https://images.unsplash.com/photo-1466781783364-36c955e42a7f?w=800&h=400&fit=crop',
    content:
      'Ev bitkileri hem yaşam alanınızı güzelleştirir hem de hava kalitesini iyileştirir. Başlangıç için dayanıklı türler idealdir: succulents, pothos ve snake plant az bakım gerektirir. Doğru saksı ve drenaj delikleri kök çürümesini önler. Sulama sıklığı mevsime göre değişir; toprağın üst katmanı kuruduğunda sulamak genel kuraldır. Güneş ihtiyacını bitki türüne göre ayarlayın ve yavaş yavaş koleksiyonunuzu büyütün.',
  },
  {
    title: 'Uyku Kalitesini Artıran Bilimsel Öneriler',
    category: 'Yaşam',
    imageUrl: 'https://images.unsplash.com/photo-1541781774459-bb2af2d05b55?w=800&h=400&fit=crop',
    content:
      'Kaliteli uyku, bağışıklık sistemi ve zihinsel sağlık için vazgeçilmezdir. Uzmanlar her gece 7-9 saat uyumayı öneriyor. Yatak odanızı serin (18-20°C), karanlık ve sessiz tutun. Yatmadan bir saat önce ekranlardan uzak durun; mavi ışık melatonin üretimini baskılar. Düzenli uyku saatleri vücudunuzun ritmini düzenler. Akşam ağır yemeklerden ve kafeinden kaçınmak da derin uyku evrelerini destekler.',
  },
  // Seyahat (3)
  {
    title: 'Kapadokya\'da Balon Turu: Bilmeniz Gereken Her Şey',
    category: 'Seyahat',
    imageUrl: 'https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?w=800&h=400&fit=crop',
    content:
      'Kapadokya\'nın gün doğumu balon turları dünyanın en ikonik deneyimlerinden biri. En iyi dönem nisan-ekim arası; hava koşulları daha stabildir. Rezervasyonunuzu en az bir hafta önceden yapın, özellikle yaz aylarında kontenjanlar hızla doluyor. Tur genellikle sabah 5 civarında başlar ve yaklaşık bir saat sürer. Rahat kıyafetler ve katmanlı giyim önerilir; sabah erken saatlerde hava serin olabilir. Fotoğraf makinenizi şarjlı tutun!',
  },
  {
    title: 'Balkanlar\'da Keşfedilmemiş 3 Rota',
    category: 'Seyahat',
    imageUrl: 'https://images.unsplash.com/photo-1555990798-0fc6c0a0e0a5?w=800&h=400&fit=crop',
    content:
      'Balkanlar, Avrupa\'nın en uygun fiyatlı ve otantik destinasyonlarından biri. Arnavut Rivierası\'nın turkuaz koyları, Karadağ\'ın Kotor körfezi ve Bosna Hersek\'in Mostar köprüsü mutlaka görülmeli. Bölge genelinde Schengen vizesi gerekmez; Türk vatandaşları birçok ülkeye pasaportla girebilir. Yerel mutfak hem lezzetli hem ekonomik. Tren ve otobüs ağı gelişmiş; araba kiralamadan da rahatça gezilebilir.',
  },
  {
    title: 'Ucuz Ama Unutulmaz Avrupa Hafta Sonu Kaçamakları',
    category: 'Seyahat',
    imageUrl: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=800&h=400&fit=crop',
    content:
      'Avrupa\'da hafta sonu tatili yapmak sandığınızdan daha uygun olabilir. Budapeşte, Prag ve Lizbon uçak bileti ve konaklama açısından cazip seçenekler sunuyor. Hostel yerine Airbnb\'de merkezi bir daire kiralamak bazen daha ekonomik. Şehir kartları müze girişlerinde indirim sağlar. Yerel pazarları ve sokak yemeklerini tercih ederek bütçenizi koruyabilirsiniz. Hafta içi uçuşlar genellikle daha ucuzdur.',
  },
  // Eğitim (3)
  {
    title: 'Üniversite Tercihinde Dikkat Edilmesi Gereken 7 Kriter',
    category: 'Eğitim',
    imageUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=400&fit=crop',
    content:
      'Üniversite tercihi hayatınızın en önemli kararlarından biridir. Sadece taban puanlara değil; bölümün iş olanaklarına, üniversitenin araştırma altyapısına ve şehir yaşamına da bakın. Staj ve iş birliği programları mezuniyet sonrası avantaj sağlar. Erasmus ve değişim programları varlığı uluslararası deneyim fırsatı sunar. Mezunların istihdam oranlarını araştırın. Son olarak, gerçekten ilgi duyduğunuz bir alanı seçmek uzun vadede mutluluğunuzu belirler.',
  },
  {
    title: 'Online Kurslarla 6 Ayda Yeni Bir Beceri Kazanın',
    category: 'Eğitim',
    imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=400&fit=crop',
    content:
      'Dijital çağda öğrenmek hiç bu kadar erişilebilir olmamıştı. Coursera, Udemy ve Khan Academy gibi platformlar programlamadan tasarıma, dilden finansa kadar binlerce kurs sunuyor. Haftada 5-10 saat ayırarak altı ayda bir alanda temel-orta seviye yetkinlik kazanabilirsiniz. Önemli olan tutarlılık: her gün kısa süreli çalışma, haftada bir uzun oturumdan daha etkilidir. Öğrendiklerinizi portfolyo projeleriyle pekiştirin.',
  },
  {
    title: 'Çocuklarda Okuma Alışkanlığı Nasıl Kazandırılır?',
    category: 'Eğitim',
    imageUrl: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&h=400&fit=crop',
    content:
      'Okuma alışkanlığı çocukluk yıllarında atılır ve ömür boyu sürer. Her gün yatmadan önce 15-20 dakika kitap okumak güzel bir ritüel oluşturur. Çocuğunuzun ilgi alanına uygun kitaplar seçin; zorlamak motivasyonu düşürür. Kütüphane ziyaretlerini eğlenceli bir aktivite haline getirin. Kendiniz de okuyarak örnek olun. Yaşına uygun seriler ve görsel ağırlıklı kitaplar küçük yaşlarda okuma sevgisini tetikler.',
  },
  // Diğer (3)
  {
    title: 'Türk Mutfağının Dünya Gastronomisindeki Yükselişi',
    category: 'Diğer',
    imageUrl: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800&h=400&fit=crop',
    content:
      'Türk mutfağı son yıllarda uluslararası arenada büyük ilgi görüyor. UNESCO\'nun gözlemevi listesindeki geleneksel yemekler, Michelin yıldızlı restoranlarda modern yorumlarla sunuluyor. Kebap, baklava ve meze kültürü dünya genelinde tanınıyor. İstanbul, Londra ve New York\'ta açılan Türk restoranları yoğun ilgi çekiyor. Yerel malzemeler ve Anadolu\'nun zengin tarım ürünleri bu başarının temelini oluşturuyor.',
  },
  {
    title: 'Yerel Pazarların Şehir Ekonomisindeki Kritik Rolü',
    category: 'Diğer',
    imageUrl: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=800&h=400&fit=crop',
    content:
      'Mahalle pazarları sadece alışveriş noktası değil; sosyal dokunun ve yerel ekonominin can damarıdır. Küçük üreticiler aracısız satış yaparak daha adil gelir elde eder. Taze ve mevsimsel ürünler hem sağlıklı hem de sürdürülebilir bir tüketim modeli sunar. Pazar alışverişi plastik ambalajı azaltır ve karbon ayak izini düşürür. Belediyelerin pazar alanlarını desteklemesi yerel girişimciliği güçlendiriyor.',
  },
  {
    title: 'Sürdürülebilir Moda: Trend mi Gerçek Bir Dönüşüm mü?',
    category: 'Diğer',
    imageUrl: 'https://images.unsplash.com/photo-1558171813-4c088754af12?w=800&h=400&fit=crop',
    content:
      'Hızlı moda endüstrisi dünyada tekstil atıklarının büyük bölümünden sorumlu. Sürdürülebilir moda hareketi ikinci el alışverişi, kaliteli ve uzun ömürlü parçaları ve etik üretimi öne çıkarıyor. Birçok marka geri dönüştürülmüş malzeme kullanmaya başladı. Tüketici bilinci arttıkça şirketler de şeffaflık konusunda daha hesap verebilir olmak zorunda. Gerçek değişim için alışveriş alışkanlıklarımızı sorgulamak gerekiyor.',
  },
];

const seedPosts = async () => {
  const email = process.env.ADMIN_EMAIL;
  if (!email) {
    console.log('Post seed atlandı: ADMIN_EMAIL tanımlı değil');
    return;
  }

  const admin = await User.findOne({ email });
  if (!admin) {
    console.log('Post seed atlandı: Admin kullanıcı bulunamadı');
    return;
  }

  let created = 0;
  let skipped = 0;

  for (const postData of POSTS) {
    const exists = await Post.findOne({ title: postData.title });
    if (exists) {
      skipped++;
      continue;
    }

    await Post.create({
      ...postData,
      author: admin._id,
    });
    created++;
  }

  console.log(`Post seed tamamlandı: ${created} oluşturuldu, ${skipped} atlandı (zaten var)`);
};

if (require.main === module) {
  connectDB()
    .then(seedPosts)
    .then(() => mongoose.connection.close())
    .catch((err) => {
      console.error('Post seed hatası:', err.message);
      process.exit(1);
    });
}

module.exports = seedPosts;
