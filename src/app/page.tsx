/**
 * Mesaja - Landing Page
 * Modern, Dark Mode, Enterprise SaaS Design
 */

import Link from 'next/link';
import {
  MessageSquare, Zap, BarChart3, CheckCircle2,
  ArrowRight, ShieldCheck, Cpu, Smartphone, Globe
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white selection:bg-blue-500/30">

      {/* Navbar */}
      <nav className="fixed w-full z-50 top-0 border-b border-white/5 bg-zinc-950/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">Mesaja</span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400">
            <a href="#features" className="hover:text-white transition-colors">Özellikler</a>
            <a href="#pricing" className="hover:text-white transition-colors">Fiyatlandırma</a>
            <a href="#demo" className="hover:text-white transition-colors">Demo</a>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/auth/login" className="text-sm font-medium text-zinc-300 hover:text-white transition-colors">
              Giriş Yap
            </Link>
            <Link href="/auth/register" className="hidden sm:flex bg-white text-zinc-950 px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-zinc-200 transition-all">
              Ücretsiz Dene
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-40 pb-20 lg:pt-52 lg:pb-32 overflow-hidden">
        {/* Subtle Gradient Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-blue-500/10 blur-[120px] rounded-full pointer-events-none opacity-50" />

        <div className="max-w-5xl mx-auto px-6 text-center relative z-10">
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white mb-8 leading-[1.1]">
            Müşteri Destek Operasyonunuzu <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
              Yapay Zeka ile Otomatize Edin.
            </span>
          </h1>

          <p className="text-xl text-zinc-400 max-w-2xl mx-auto mb-12 leading-relaxed font-light">
            WhatsApp üzerinden gelen mesajları saniyeler içinde yanıtlayın, siparişleri yönetin ve satışlarınızı artırın. 7/24 çalışan dijital asistanınız.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
            <Link href="/auth/register" className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-blue-600 to-cyan-500 text-white rounded-full font-semibold hover:shadow-lg hover:shadow-blue-500/25 transition-all flex items-center justify-center gap-2 text-lg">
              Hemen Başla
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="#how-it-works" className="w-full sm:w-auto px-8 py-4 bg-zinc-900 border border-zinc-800 text-zinc-300 rounded-full font-medium hover:bg-zinc-800 hover:text-white transition-colors flex items-center justify-center">
              Nasıl Çalışır?
            </Link>
          </div>

          {/* Social Proof */}
          <div className="pt-8 border-t border-white/5">
            <p className="text-sm font-medium text-zinc-500 mb-6 uppercase tracking-wider">GÜVENEN İŞLETMELER</p>
            <div className="flex flex-wrap justify-center gap-8 md:gap-16 opacity-40 grayscale">
              <span className="text-xl font-bold font-serif">Astra</span>
              <span className="text-xl font-bold font-mono">NEXUS</span>
              <span className="text-xl font-bold italic">Vortex</span>
              <span className="text-xl font-bold font-sans tracking-widest">GLOBAL</span>
              <span className="text-xl font-bold font-serif">Pinnacle</span>
            </div>
          </div>
        </div>
      </section>

      {/* Hero Dashboard Preview (Mockup) */}
      <section className="px-4 pb-24 relative z-20">
        <div className="max-w-6xl mx-auto p-2 bg-gradient-to-b from-white/10 to-transparent rounded-2xl">
          <div className="bg-[#0f0f11] rounded-xl border border-white/10 overflow-hidden shadow-2xl shadow-blue-900/10">
            <div className="h-10 bg-zinc-900 border-b border-white/5 flex items-center px-4 gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50" />
              <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50" />
            </div>
            <div className="p-8 grid md:grid-cols-3 gap-6 opacity-80 pointer-events-none select-none">
              <div className="bg-zinc-900/50 border border-white/5 rounded-xl p-6 h-32"></div>
              <div className="bg-zinc-900/50 border border-white/5 rounded-xl p-6 h-32"></div>
              <div className="bg-zinc-900/50 border border-white/5 rounded-xl p-6 h-32"></div>
              <div className="md:col-span-3 bg-zinc-900/50 border border-white/5 rounded-xl h-64"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32 bg-zinc-950 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-20">
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Her Şey Kontrol Altında.</h2>
            <p className="text-xl text-zinc-400 max-w-2xl">
              İşletmenizi büyütmek için tasarlanmış güçlü özellikler.
              Karmaşık süreçleri yapay zekaya bırakın.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Card 1 */}
            <div className="group p-8 rounded-2xl bg-zinc-900/30 border border-white/5 hover:border-blue-500/30 transition-all hover:bg-zinc-900/60">
              <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center mb-6 border border-blue-500/10 group-hover:scale-110 transition-transform">
                <Cpu className="w-6 h-6 text-blue-500" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Akıllı Yanıt Sistemi</h3>
              <p className="text-zinc-400 leading-relaxed">
                Botunuz SSS veritabanından öğrenir ve müşterilere anında, doğru yanıtlar verir. Eğitmek sadece saniyeler sürer.
              </p>
            </div>

            {/* Card 2 */}
            <div className="group p-8 rounded-2xl bg-zinc-900/30 border border-white/5 hover:border-emerald-500/30 transition-all hover:bg-zinc-900/60">
              <div className="w-12 h-12 bg-emerald-500/10 rounded-lg flex items-center justify-center mb-6 border border-emerald-500/10 group-hover:scale-110 transition-transform">
                <Smartphone className="w-6 h-6 text-emerald-500" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Hibrit Kontrol</h3>
              <p className="text-zinc-400 leading-relaxed">
                Bot yetersiz kaldığında veya özel durumlarda anında devreye girin. Manuel mesajlaşma ve AI arasında pürüzsüz geçiş.
              </p>
            </div>

            {/* Card 3 */}
            <div className="group p-8 rounded-2xl bg-zinc-900/30 border border-white/5 hover:border-purple-500/30 transition-all hover:bg-zinc-900/60">
              <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center mb-6 border border-purple-500/10 group-hover:scale-110 transition-transform">
                <BarChart3 className="w-6 h-6 text-purple-500" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Derinlemesine Analiz</h3>
              <p className="text-zinc-400 leading-relaxed">
                Mesaj trafiği, botun başarı oranı ve müşteri memnuniyeti. Tüm veriler şeffaf bir şekilde dashboard'unuzda.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-32 bg-zinc-950 border-t border-white/5 relative overflow-hidden">
        <div className="absolute top-1/2 left-0 w-full h-[500px] bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none -translate-y-1/2" />
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Nasıl Çalışır?</h2>
            <p className="text-xl text-zinc-400 max-w-2xl mx-auto">
              Sadece 3 adımda WhatsApp destek hattınızı tam otonom hale getirin.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-12 relative">
            {/* Connecting Line */}
            <div className="hidden md:block absolute top-12 left-[15%] right-[15%] h-[2px] bg-gradient-to-r from-blue-500/10 via-emerald-500/30 to-purple-500/10" />

            {/* Step 1 */}
            <div className="relative text-center">
              <div className="w-24 h-24 mx-auto bg-zinc-900 border-2 border-zinc-800 rounded-full flex items-center justify-center mb-8 relative z-10">
                <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center text-blue-400 font-bold text-2xl">1</div>
              </div>
              <h3 className="text-xl font-bold text-white mb-4">Sisteme Kayıt Olun</h3>
              <p className="text-zinc-400 leading-relaxed">
                İşletmeniz için hemen bir hesap oluşturun. Kurulum gerektirmez, tamamen bulut tabanlıdır.
              </p>
            </div>

            {/* Step 2 */}
            <div className="relative text-center">
              <div className="w-24 h-24 mx-auto bg-zinc-900 border-2 border-emerald-500/50 shadow-[0_0_30px_rgba(16,185,129,0.2)] rounded-full flex items-center justify-center mb-8 relative z-10">
                <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 font-bold text-2xl">2</div>
              </div>
              <h3 className="text-xl font-bold text-white mb-4">WhatsApp'ı Bağlayın</h3>
              <p className="text-zinc-400 leading-relaxed">
                İşletme numaranızı WhatsApp Bulut API üzerinden güvenle platformumuza entegre edin.
              </p>
            </div>

            {/* Step 3 */}
            <div className="relative text-center">
              <div className="w-24 h-24 mx-auto bg-zinc-900 border-2 border-zinc-800 rounded-full flex items-center justify-center mb-8 relative z-10">
                <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center text-purple-400 font-bold text-2xl">3</div>
              </div>
              <h3 className="text-xl font-bold text-white mb-4">AI'ı Eğitin & Başlayın</h3>
              <p className="text-zinc-400 leading-relaxed">
                Soruları ve cevapları ekleyin. Botunuz saniyeler içinde öğrensin ve müşterilerinize yanıt vermeye başlasın.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Interactive Section */}
      <section id="demo" className="py-32 bg-zinc-900 relative border-t border-white/5 overflow-hidden">
        <div className="absolute right-0 bottom-0 w-[600px] h-[600px] bg-blue-600/10 blur-[150px] rounded-full pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left Content */}
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium mb-6">
                <Zap className="w-4 h-4" /> Gücü Hissedin
              </div>
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">Yapay zekanın müşterilerinizle nasıl konuştuğunu görün.</h2>
              <p className="text-xl text-zinc-400 leading-relaxed mb-8">
                Tıpkı gerçek bir insan gibi doğal, empatik ve çözüm odaklı. Saatlerce eğitim vermenize gerek yok; sadece ne satacağınızı söyleyin, o halletsin.
              </p>

              <ul className="space-y-4 mb-10">
                <li className="flex items-center gap-3 text-zinc-300">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" /> Türkçe Doğal Dil İşleme (NLP)
                </li>
                <li className="flex items-center gap-3 text-zinc-300">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" /> Marka dilinize göre duygu analizi
                </li>
                <li className="flex items-center gap-3 text-zinc-300">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" /> Anında ürün / kargo bilgisi eşleştirme
                </li>
              </ul>

              <Link href="/auth/register" className="inline-flex px-8 py-4 bg-white text-zinc-950 rounded-xl font-bold hover:bg-zinc-200 transition-colors">
                Ücretsiz Denemeye Başla
              </Link>
            </div>

            {/* Right Chat Mockup */}
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-[2.5rem] blur opacity-20"></div>
              <div className="relative bg-zinc-950 border border-zinc-800 rounded-[2rem] shadow-2xl overflow-hidden aspect-[9/16] max-w-sm mx-auto flex flex-col">
                {/* Chat Header */}
                <div className="h-16 bg-zinc-900 border-b border-zinc-800 flex items-center px-4 gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white font-bold text-sm">MB</div>
                  <div className="flex-1">
                    <h3 className="text-sm font-bold text-white leading-none mb-1">Mesaja Butik</h3>
                    <p className="text-[10px] text-emerald-500 font-medium">Çevrimiçi</p>
                  </div>
                </div>

                {/* Chat Body */}
                <div className="flex-1 p-4 bg-[#0B141A] space-y-4 overflow-hidden relative">
                  {/* Whatsapp BG Pattern simulation */}
                  <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(circle at center, #ffffff 1px, transparent 1px)', backgroundSize: '10px 10px' }} />

                  <div className="flex justify-start relative z-10">
                    <div className="bg-[#202C33] text-[#E9EDEF] px-3 py-2 rounded-lg rounded-tl-sm max-w-[85%] text-sm shadow-sm">
                      Merhaba, yeni çıkan siyah deri ceketinizin L bedeni ne zaman stoklara girer? Bir de kargo ücretsiz mi?
                      <span className="float-right text-[10px] text-zinc-500 ml-4 mt-2">14:02</span>
                    </div>
                  </div>

                  <div className="flex justify-end relative z-10 animate-in fade-in slide-in-from-bottom-2 duration-700 delay-500 fill-mode-both">
                    <div className="bg-[#005C4B] text-[#E9EDEF] px-3 py-2 rounded-lg rounded-tr-sm max-w-[85%] text-sm shadow-sm">
                      Merhaba! Siyah deri ceketimizin L bedeni bu Cuma günü tekrar stoklarımızda olacak. Ön sipariş vermek isterseniz bağlantı gönderebilirim. ✨<br /><br />Tüm alışverişlerimizde kargo ücretsizdir! Sepetinize ekleyebileceğiniz başka bir ürün var mı?
                      <span className="float-right text-[10px] text-green-300 ml-4 mt-2">14:02</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-32 bg-zinc-950 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Basit Fiyatlandırma.</h2>
            <p className="text-xl text-zinc-400 max-w-2xl mx-auto">
              Gizli ücret yok. İhtiyacınıza uygun planı seçin ve hemen başlayın.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Starter */}
            <div className="p-8 rounded-2xl bg-zinc-900/20 border border-white/5 flex flex-col">
              <h3 className="text-lg font-semibold text-white mb-2">Başlangıç</h3>
              <div className="text-4xl font-bold text-white mb-6">₺0<span className="text-lg text-zinc-500 font-normal">/ay</span></div>
              <p className="text-zinc-400 mb-8 text-sm">Küçük işletmeler ve denemek isteyenler için.</p>
              <ul className="space-y-4 mb-8 flex-1">
                <li className="flex items-center gap-3 text-zinc-300 text-sm"><CheckCircle2 className="w-4 h-4 text-zinc-500" /> 100 Mesaj/Ay</li>
                <li className="flex items-center gap-3 text-zinc-300 text-sm"><CheckCircle2 className="w-4 h-4 text-zinc-500" /> Temel AI Analizi</li>
                <li className="flex items-center gap-3 text-zinc-300 text-sm"><CheckCircle2 className="w-4 h-4 text-zinc-500" /> 1 Kullanıcı</li>
              </ul>
              <button className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-medium transition-colors">Şimdi Başla</button>
            </div>

            {/* Pro */}
            <div className="p-8 rounded-2xl bg-zinc-900/50 border border-blue-500/30 relative flex flex-col shadow-2xl shadow-blue-500/5">
              <div className="absolute top-0 right-0 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-bl-xl rounded-tr-xl">POPÜLER</div>
              <h3 className="text-lg font-semibold text-white mb-2">Pro</h3>
              <div className="text-4xl font-bold text-white mb-6">₺499<span className="text-lg text-zinc-500 font-normal">/ay</span></div>
              <p className="text-zinc-400 mb-8 text-sm">Büyüyen işletmeler için tam güç.</p>
              <ul className="space-y-4 mb-8 flex-1">
                <li className="flex items-center gap-3 text-white text-sm"><CheckCircle2 className="w-4 h-4 text-blue-500" /> 5000 Mesaj/Ay</li>
                <li className="flex items-center gap-3 text-white text-sm"><CheckCircle2 className="w-4 h-4 text-blue-500" /> Gelişmiş AI Modeli</li>
                <li className="flex items-center gap-3 text-white text-sm"><CheckCircle2 className="w-4 h-4 text-blue-500" /> Sınırsız SSS</li>
                <li className="flex items-center gap-3 text-white text-sm"><CheckCircle2 className="w-4 h-4 text-blue-500" /> Öncelikli Destek</li>
              </ul>
              <button className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-medium transition-colors">Pro'ya Geç</button>
            </div>

            {/* Enterprise */}
            <div className="p-8 rounded-2xl bg-zinc-900/20 border border-white/5 flex flex-col">
              <h3 className="text-lg font-semibold text-white mb-2">Enterprise</h3>
              <div className="text-4xl font-bold text-white mb-6">Özel<span className="text-lg text-zinc-500 font-normal"></span></div>
              <p className="text-zinc-400 mb-8 text-sm">Büyük ölçekli operasyonlar için.</p>
              <ul className="space-y-4 mb-8 flex-1">
                <li className="flex items-center gap-3 text-zinc-300 text-sm"><CheckCircle2 className="w-4 h-4 text-zinc-500" /> Sınırsız Mesaj</li>
                <li className="flex items-center gap-3 text-zinc-300 text-sm"><CheckCircle2 className="w-4 h-4 text-zinc-500" /> Özel Entegrasyonlar</li>
                <li className="flex items-center gap-3 text-zinc-300 text-sm"><CheckCircle2 className="w-4 h-4 text-zinc-500" /> 7/24 Özel Temsilci</li>
              </ul>
              <button className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-medium transition-colors">İletişime Geç</button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-zinc-950 pt-20 pb-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-16">
            <div className="col-span-2">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
                  <MessageSquare className="w-3 h-3 text-white" />
                </div>
                <span className="text-lg font-bold text-white">Mesaja</span>
              </div>
              <p className="text-zinc-500 text-sm max-w-xs leading-relaxed">
                Yapay zeka teknolojileri ile müşteri deneyimini dönüştürüyoruz.
                İşletmeniz için en akıllı iletişim ortağı.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-6">Ürün</h4>
              <ul className="space-y-3 text-sm text-zinc-500">
                <li><Link href="#features" className="hover:text-blue-400 transition-colors">Özellikler</Link></li>
                <li><Link href="#pricing" className="hover:text-blue-400 transition-colors">Fiyatlandırma</Link></li>
                <li><Link href="#how-it-works" className="hover:text-blue-400 transition-colors">Nasıl Çalışır</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-6">Yasal</h4>
              <ul className="space-y-3 text-sm text-zinc-500">
                <li><span className="hover:text-blue-400 transition-colors cursor-not-allowed" title="Yakında!">Gizlilik</span></li>
                <li><span className="hover:text-blue-400 transition-colors cursor-not-allowed" title="Yakında!">Koşullar</span></li>
                <li><span className="hover:text-blue-400 transition-colors cursor-not-allowed" title="Yakında!">İletişim</span></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-zinc-600">
            <p>© 2024 Mesaja AI Technologies. Tüm hakları saklıdır.</p>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Globe className="w-3 h-3" />
                <span>Türkçe (TR)</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3 h-3" />
                <span>256-bit SSL Secured</span>
              </div>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
