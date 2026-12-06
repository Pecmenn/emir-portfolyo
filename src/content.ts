// Sitedeki tüm içerik src/content/ altındaki JSON dosyalarında durur ve /admin panelinden düzenlenir.
// Bu dosya yalnızca türleri tanımlar ve içeriği bileşenlere dağıtır.
// Her metin { tr, en } çiftidir; dil seçicisi ikisi arasında geçiş yapar.

import contactData from './content/contact.json';
import playData from './content/play.json';
import siteData from './content/site.json';
import uiData from './content/ui.json';

export type Lang = 'tr' | 'en';
export type Text = { tr: string; en: string };

// alt: ekran okuyucu için görsel açıklaması (isteğe bağlı); boşsa görsel dekoratif sayılır
export type GalleryBlock =
  // Yan yana iki eşit görsel
  | { type: 'pair'; image1: string; image2: string; alt?: Text }
  // Bir metin ve bir görsel yan yana; side görselin hangi tarafta olduğunu belirler
  | { type: 'text-image'; text: Text; image: string; side: 'left' | 'right'; alt?: Text }
  // Sayfa genişliğinde görsel (kendi oranında), altında isteğe bağlı büyük bir cümle
  | { type: 'full'; image: string; quote?: Text; alt?: Text }
  // Sessiz, döngüde, ekranda görününce oynayan video. full: tam genişlik; değilse ortada daha dar
  | { type: 'video'; video: string; full: boolean }
  // Bölüm başlığı ve açıklaması
  | { type: 'text'; title: Text; text: Text }
  // Numaralı bölüm açılışı (01, 02 ...); numara bloğun sırasından otomatik gelir. world verilirse bölüm ve
  // ardından gelen bloklar o dünyada geçer: sayfa rengi o dünyaya akar, portal halkası açılır (bkz. WorldTour)
  | { type: 'chapter'; title: Text; text: Text; world?: ChapterWorld }
  // Fare hareketine göre 3 boyutlu eğilen tek görsel (ör. saydam zeminli cihaz görseli)
  | { type: 'showcase'; image: string; alt?: Text }
  // Fareyle ya da parmakla yatayda sürüklenen görsel şeridi
  | { type: 'strip'; images: string[]; alt?: Text }
  // Bölüm ekranda sabit kalır; kaydırdıkça saydam zeminli parçalar (ör. kaykaylar, karakterler) tek tek uçarak
  // gelip yelpaze (fan) ya da ızgara (grid) biçiminde dizilir
  | { type: 'flock'; title: Text; text: Text; images: string[]; layout: 'fan' | 'grid'; alt?: Text }
  // Bölüm ekranda sabit kalır; kaydırdıkça taslak görselin üstünden son hâli açılır. İki görsel aynı boyutta olmalı
  | { type: 'compare'; before: string; after: string; beforeLabel: Text; afterLabel: Text; alt?: Text }
  // Bölüm ekranda sabit kalır; sayfa aşağı kaydıkça görseller yatayda akar (ör. uygulama ekranları)
  | { type: 'pan'; title: Text; text: Text; images: string[]; alt?: Text }
  // Akış şeması: bir otomasyonun adımları birbirine bağlı kutular olarak (ör. tablo → yapay zekâ → mailing)
  | { type: 'flow'; title: Text; text: Text; steps: Step[] }
  // Sayfada oynanan bir oyun bölümü; game hangi oyunun kodlanmış bölümünün gösterileceğini seçer
  | { type: 'game'; game: 'snack-pack'; title: Text; text: Text }
  // Bölüm ekranda sabit kalır; kaydırdıkça geniş açılış görselinde kamera from noktasından (yatay %) portala
  // (toX / toY, %) kayıp içine dalar, ardından duraklar portaldan kendi renkleriyle açılır (ör. oyunun dünyaları).
  // exit verilirse sonunda portal bu renge açılır (ör. ardından gelen ilk dünyanın rengi); duraklar boş olabilir
  | { type: 'journey'; title: Text; text: Text; image: string; from: number; toX: number; toY: number; stages: JourneyStop[]; exit?: string; alt?: Text };

// Yolculuk durağı: başlık, açıklama, görsel, arkadan süzülen saydam parça (isteğe bağlı) ve zemin rengi
export type JourneyStop = { title: Text; text: Text; image: string; accent: string; color: string };

// Dünyanın arka planında oynayan hafif ortam efekti
export type Ambient = 'none' | 'embers' | 'bubbles' | 'sand' | 'clouds';

// Bölümün geçtiği dünya: adı, sayfanın akacağı renk, o dünyanın kaykayı (kahraman kapıya bununla girer), ortam efekti,
// dünya kapısı (portal görseli; bölüm başında kahraman içine kayar), element simgesi (bölüm başında büyük filigran)
// ve sahne objeleri (dünya boyunca kenarlarda ve arkada farklı derinliklerde süzülen saydam objeler).
// image: kapı yoksa bölüm başında kart olarak gösterilen görsel (ör. oyunun o dünyadaki ekranı)
export type ChapterWorld = {
  name: Text;
  color: string;
  image: string;
  accent: string;
  ambient: Ambient;
  gate?: string;
  icon?: string;
  props?: string[];
};

export type CaseStudy = {
  challenge: Text;
  process: Text;
  result: Text;
  metrics: { value: string; label: Text }[];
};

export type Project = {
  order: number;
  slug: string;
  title: string;
  discipline: Text;
  year: string;
  cover: string;
  // İsteğe bağlı kapak videosu (yüklenen dosya /videos/... ya da doğrudan .mp4/.webm bağlantısı).
  // Varsa kapak görselinin yerine oynar; görsel, video yüklenene kadar ve geçiş animasyonunda kullanılır.
  coverVideo?: string;
  // Dar ekranda (telefon) kapağın yatayda hangi bölümü görünür: 0 sol kenar, 50 orta (varsayılan), 100 sağ kenar
  coverFocus?: number;
  summary: Text;
  client: string;
  role: Text;
  services: Text;
  intro: Text;
  // UI/UX ve pazarlama projelerinde vaka çalışması bölümü gösterilir; marka ve motion projelerinde boş bırakılır
  caseStudy?: CaseStudy;
  gallery: GalleryBlock[];
  // Künye ve galeri koyu zeminde gösterilir (koyu tonlu sunumlar için)
  dark?: boolean;
  // Pasif proje sitede hiçbir yerde gösterilmez (giriş, işler listesi, sonraki proje, proje sayfası); panelde kalır
  hidden?: boolean;
  // İsteğe bağlı zemin rengi (ör. #131814). Sunum görsellerinin zeminiyle aynı renk verilirse görseller
  // sayfayla kesintisiz bir yüzey oluşturur
  canvas?: string;
  // Dünyalı (yolculuk) sayfalarda kaykaya binen kahramanın yandan görünen tam boy görseli (saydam zeminli); her dünyanın
  // girişinde o dünyanın kaykayıyla kapıya kayar
  rider?: string;
  // Projenin ait olduğu alanlar (Design / Build / Automate); İşler sayfasındaki filtreler bundan oluşur
  areas?: Area[];
  // Varsa galerinin yerine kaydırmayla oynayan sahneler gösterilir; sceneFont sahnelerde kullanılan marka yazısı
  // (Google Fonts biçiminde, ör. "Sora:wght@400;600;800")
  scenes?: Scene[];
  sceneFont?: string;
  // Varsa sayfa, sahneler yerine tek bir haritada kaydırmalı yürüyüş olarak gösterilir (bkz. TrailData)
  trail?: TrailData;
  // Varsa sayfa, bir oyunun bölüm haritasında kaydırmalı yürüyüş olarak gösterilir (bkz. SagaData)
  saga?: SagaData;
};

export type Area = 'design' | 'build' | 'automate';

// Sahne motoru (bkz. src/components/Scenes.tsx). Değerler [x, y, dönüş, ölçek, opaklık]; x ve y çalışma alanı
// biriminde (masaüstünde 1600×900, telefonda 400×700). start/end sahne ilerlemesinde 0-1 aralığıdır; out varsa
// katman aynı sahnede ikinci bir hareketle çıkar. Eksik değerler bir sonraki duruşun değerini alır
export type SceneMotion = {
  from?: number[];
  to?: number[];
  start?: number;
  end?: number;
  out?: { to: number[]; start: number; end: number };
};

// Fotoğraftaki bir telefon ekranı: maske (parmaklar önde kalsın diye), perspektif matrisi ve sırayla gösterilecek
// ekran görselleri. swap: her geçişin sahne ilerlemesindeki yeri (görsel sayısından bir eksik)
export type SceneScreen = { mask: string; matrix: string; w: number; h: number; images: string[]; swap?: number[] };

export type SceneLayer = {
  // photo: ekranı yerleştirilmiş fotoğraf · screen: tek uygulama ekranı · text: başlık ve metin · para: kaydırdıkça
  // kelime kelime aydınlanan paragraf · scrim: okunurluk için karartma · glow: renkli ışık · swatch: renk örneği ·
  // svg: logo gibi vektör · word: marka yazısıyla tek kelime · type: yazı tipi örneği · toast: bildirim kartı ·
  // steps: sahnedeki adımların ilerleme çizgisi · live: projeye özel canlı katman (bkz. src/components/kusur/KusurLive.tsx)
  kind: 'photo' | 'screen' | 'text' | 'para' | 'scrim' | 'glow' | 'swatch' | 'svg' | 'word' | 'type' | 'toast' | 'steps' | 'live';
  // live katmanın adı ve ayarları
  live?: string;
  props?: Record<string, unknown>;
  // text ve para: başlık sitenin dar büyük harfli yazısı yerine bu yazı tipiyle dizilir
  face?: string;
  // screen: telefonun çerçeve rengi; verilirse ekran ince bir kasayla çizilir
  bezel?: string;
  // [x, y, genişlik, yükseklik?] çalışma alanı biriminde; full verilirse katman bütün sahneyi kaplar
  box?: number[];
  full?: boolean;
  z?: number;
  motion?: SceneMotion;
  // Hareketin merkezi: fotoğrafta fotoğraf pikseli, diğerlerinde katmanın yüzdesi
  origin?: number[];
  // Metin, paragraf ve adım katmanları: [giriş, çıkış?] sahne ilerlemesinde
  at?: number[];
  // Yoldaki {lang}, sitenin diline çevrilir (ör. /images/iz/ui/{lang}/kesfet.webp)
  src?: string;
  width?: number;
  height?: number;
  screens?: SceneScreen[];
  // Bütün sahneyi kaplayan fotoğrafta kırpmanın odağı [0-1, 0-1]
  focus?: number[];
  radius?: number;
  // Fareyle üzerine gelince: 'bubble' katman hafifçe kalkar ve bir kez baloncuk gibi esner (index.css .scene-bubble)
  hover?: 'bubble';
  kicker?: Text;
  title?: Text;
  text?: Text;
  label?: Text;
  labels?: Text[];
  size?: number;
  textSize?: number;
  align?: 'left' | 'center';
  side?: 'left' | 'bottom' | 'top';
  color?: string;
  ink?: string;
  accent?: string;
  font?: string;
  weight?: number;
  // word ve type katmanlarında harf aralığı (em); verilmezse motorun sıkı varsayılanı
  tracking?: number;
  // type katmanında açıklama satırının yazı tipi; verilmezse font
  labelFont?: string;
  name?: string;
  value?: string;
  svg?: string;
  // Telefonda değişen alanlar; hide verilirse katman telefonda gösterilmez
  m?: Partial<Omit<SceneLayer, 'm' | 'kind'>> & { hide?: boolean };
};

// length: sahnenin kaydırma uzunluğu (vh, telefonda mlength); sahne bu süre boyunca ekranda sabit kalır
// bg: sayfanın bu sahnedeki zemin rengi; bgShift: sahne ilerlerken (start-end arası) geçilen ikinci renk
export type Scene = {
  length: number;
  mlength?: number;
  bg?: string;
  bgShift?: { color: string; start: number; end: number };
  layers: SceneLayer[];
};

// Yürüyüş motoru (src/components/Trail.tsx): sayfa tek bir harita, kaydırmak o haritada yürümek.
// ease: out (varsayılan) | inout | linear | back (yerine otururken taşar) | stamp (mühür gibi iner)
// scrub: hareket azaltma açıkken de oynar (yalnızca saydamlık ya da zamanı anlatan hareketler için)
export type TrailMotion = SceneMotion & { ease?: 'out' | 'inout' | 'linear' | 'back' | 'stamp'; scrub?: boolean };

export type TrailLayer = {
  // photo · screen · text (başlık ve metin) · svg · note (pinlenmiş kâğıt) · label (küçük yazı) · fact (boya durumlu bilgi) ·
  // stamp (mühür) · sign (yol tabelası) · font (yazı tipi örneği) · frame (harita bölgesi çerçevesi) · shade (geçen gölge) ·
  // scrim (tam ekran örtü) · typed (harf harf yazılan metin) · ticker (sırayla değişen yazı) · count (sayaç) · bar (ilerleme)
  kind: 'photo' | 'screen' | 'text' | 'svg' | 'note' | 'label' | 'fact' | 'stamp' | 'sign' | 'font' | 'frame' | 'shade' | 'scrim' | 'typed' | 'ticker' | 'count' | 'bar';
  // [x, y, genişlik, yükseklik?] durağın çalışma alanında
  box?: number[];
  full?: boolean;
  z?: number;
  // top: gece örtüsünün üstünde kalır · fixed: kameradan bağımsız, ekrana sabit. Verilmezse haritanın üstünde durur
  plane?: 'top' | 'fixed';
  // Son durakta rotanın tamamı görünürken yerinde kalır
  keep?: boolean;
  // Açılış: hareketin başlangıcı bütün ekranı kaplayacak şekilde hesaplanır
  cover?: boolean;
  motion?: TrailMotion;
  // x: soldan sağa açılır · xr: soldan sağa silinir · circle: at noktasından dairesel açılır (değerler yüzde)
  clip?: { type: 'x' | 'xr' | 'circle'; from?: number; to?: number; start: number; end: number; at?: number[] };
  // Hareketin merkezi, katmanın yüzdesi
  origin?: number[];
  // text, label: [giriş, çıkış?] · typed, count, bar: [başlangıç, bitiş] · ticker: her değerin giriş anı
  at?: number[];
  // Yoldaki {lang}, sitenin diline çevrilir
  src?: string;
  width?: number;
  height?: number;
  radius?: number;
  filter?: string;
  print?: boolean;
  glow?: string;
  kicker?: Text;
  title?: Text;
  text?: Text;
  label?: Text;
  values?: Text[];
  name?: string;
  value?: string;
  size?: number;
  textSize?: number;
  kickerSize?: number;
  weight?: number;
  align?: 'left' | 'center' | 'right';
  color?: string;
  ink?: string;
  accent?: string;
  font?: string;
  dot?: string;
  state?: 'fresh' | 'faded' | 'none';
  svg?: string;
  from?: number;
  to?: number;
  unit?: string;
  m?: Partial<Omit<TrailLayer, 'm' | 'kind'>> & { hide?: boolean };
};

export type TrailStop = {
  // Genel bakıştaki etiket
  flag?: Text;
  // Dünya koordinatı; fit verilen durakta kamera rotanın tamamını sığdırır (fitTop: üstte yazıya bırakılan alan)
  at?: number[];
  fit?: boolean;
  fitTop?: number;
  // Kaydırma uzunlukları (vh): durakta kalış ve bir önceki duraktan yol
  length: number;
  transit?: number;
  zoom?: number;
  // Yolda kameranın yatması (derece)
  turn?: number;
  // Yolun durak içindeki noktaları: [x, y, q?]
  way?: number[][];
  // Zaman çizgileri: clock, km, alt, sig, tone, ink, trail, night, beam, iris, fade, hud, tag → [q, değer] listesi
  tracks?: Record<string, (number | string)[][]>;
  layers: TrailLayer[];
  m?: Partial<Omit<TrailStop, 'm' | 'layers'>>;
};

export type TrailData = {
  label: Text;
  hud: { clock: Text; dist: Text; alt: Text; signal: Text; hiker: string };
  stops: TrailStop[];
};

type Site = {
  name: string;
  monogram: string;
  role: Text;
  email: string;
  cv: string;
  formEndpoint: string;
  socials: { label: string; href: string }[];
};

export const site = siteData as Site;
// CV bağlantısı yalnızca içerikte bir yol tanımlıysa gösterilir (boşsa düğmeler gizlenir)
export const cvUrl = (site.cv ?? '').trim();
export const ui = uiData;
export const contact = contactData;

// Panelde boş bırakılan vaka çalışması alanları sayfada bölüm olarak görünmesin
function hasCaseStudy(cs: CaseStudy | undefined): cs is CaseStudy {
  return !!cs && !!(cs.challenge?.tr || cs.process?.tr || cs.result?.tr || cs.metrics?.length);
}

const projectFiles = import.meta.glob<Project>('./content/projects/*.json', { eager: true, import: 'default' });

// Sitede yalnızca aktif projeler kullanılır
export const projects: Project[] = Object.values(projectFiles)
  .filter((p) => !p.hidden)
  .map((p) => ({ ...p, caseStudy: hasCaseStudy(p.caseStudy) ? p.caseStudy : undefined, gallery: p.gallery ?? [] }))
  .sort((a, b) => a.order - b.order);

// Pasif projeler dahil tüm başlıklar: oyun alanındaki parçaların etiketinde kullanılır
export const projectTitles: Record<string, string> = Object.fromEntries(Object.values(projectFiles).map((p) => [p.slug, p.title]));

// Yeni ana sayfa prototipi (/yeni): oyun alanı, proje indeksi ve hizmetler
// h: parçanın geniş ekrandaki yüksekliği (px); dar ekranda oranla küçülür
export type Sticker = { src: string; slug: string; h: number };
export type Play = {
  hello: Text;
  statement: { tr: string[]; en: string[] };
  text: Text;
  // Üst menüdeki "Birlikte çalışalım" düğmesi
  ctaContact: Text;
  hint: Text;
  hintTouch: Text;
  // Ana sayfadaki 3B kutunun köşesindeki açıklama (objelerin hangi oyunlardan geldiği)
  pitCaption?: Text;
  open: Text;
  workTitle: Text;
  all: Text;
  servicesTitle: Text;
  services: { title: Text; text: Text; example: string }[];
  exampleLabel: Text;
  stickers: Sticker[];
  // Yeni ana sayfa (Design. Build. Automate.). Çok satırlı başlıklarda satırlar "\n" ile ayrılır
  // video: açılışın sağında sola doğru solan arka plan videosu (/videos/... ya da .mp4/.webm bağlantısı); poster: yüklenene kadar görünen kare
  hero: { lines: string[]; accent: number; intro: Text; status: Text; video: string; poster: string };
  // Üç alan satırları Hakkımda bölümünde, fotoğraf ve metnin yanında
  areas: { items: AreaItem[] };
  work: { title: Text; text: Text; all: Text };
  about: { title: Text; text: Text; photo: string };
  process: { title: Text; text: Text; steps: Step[] };
};

export type AreaItem = { key: Area; title: string; text: Text };
export type Step = { title: Text; text: Text };
export const play = playData as Play;

// Bölüm haritası motoru (src/components/saga/Saga.tsx): arka planda oyunun kendi haritası, kaydırdıkça savaşçı
// patikada ilerler; her bölümde (stop) haritanın üstüne o bölümün ekranı açılır.
export type SagaKind = 'cover' | 'guild' | 'match' | 'arsenal' | 'arena' | 'armor' | 'pets' | 'build' | 'kit' | 'store' | 'victory';

export type SagaItem = { image?: string; label?: Text; text?: Text; code?: string };

export type SagaStop = {
  kind: SagaKind;
  // Bölümün haritadaki yüksekliği (harita görselinin pikseli)
  at: number;
  // Bölüm ekranının ve ondan önceki yürüyüşün kaydırma uzunluğu (vh)
  length: number;
  walk?: number;
  flag?: Text;
  kicker?: Text;
  title: Text;
  text?: Text;
  note?: Text;
  // Bölüm ilerlemesinde (0-1) ekran içindeki adımların başladığı yerler
  steps?: number[];
  messages?: Text[];
  colors?: string[];
  // Anlamı bölümün türüne göre değişir (bkz. src/components/saga/Screens.tsx)
  items: SagaItem[];
};

export type SagaData = {
  label: Text;
  level: Text;
  skip: Text;
  logo: string;
  arena: string;
  map: { image: string; width: number; height: number };
  // Aşağıdan yukarı patika noktaları (harita pikseli)
  path: number[][];
  // [başlangıç, zırh bölümünden sonrası]
  heroes: string[];
  // Yoldaşlar bölümünden sonra savaşçının peşinden gelen evcil hayvanlar
  pets: string[];
  stops: SagaStop[];
};
