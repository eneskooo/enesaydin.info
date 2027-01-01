// Uygulamadaki kare şeritlerini oynatır: [kare, milisaniye] çiftleri kareler.json ile aynıdır.
{
  const dur = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IDLE = [[0,2000],[1,50],[2,60],[3,120],[4,60],[1,50],[5,1500],[6,80],[7,260],[6,80],[0,1200],[8,110],[9,110],[10,280],[11,140]];
  const SLEEP = [[0,900],[1,260],[2,260],[3,260],[4,260],[5,800],[6,300],[7,300],[8,300],[9,300],[10,900],[11,220]];
  const EAT = [[0,500],[1,80],[2,80],[3,80],[4,120],[5,90],[6,130],[7,130],[8,120],[7,130],[5,90],[6,130],[7,130],[8,120],[9,170],[4,100],[10,110],[11,110]];
  const PATI = [[0,600],[1,90],[2,90],[3,100],[4,160],[5,150],[6,150],[7,150],[6,150],[5,150],[6,150],[7,150],[8,450],[9,100],[10,100],[11,90]];
  const sira = (n, ms) => Array.from({ length: n }, (_, i) => [i, ms]);
  const ters = (s) => s.slice().reverse();
  const KALK = sira(12, 95), UYAN = sira(12, 95), KAP = sira(6, 70);

  const yuklu = {};
  const yukle = (ad) => yuklu[ad] ??= new Promise((ok) => { const g = new Image(); g.onload = g.onerror = ok; g.src = `assets/${ad}.webp`; });
  const bekle = (ms) => new Promise((ok) => setTimeout(ok, ms));

  // Her hayvanın tek oynatıcısı vardır; yeni oyun öncekini durdurur.
  const oynatici = (el) => {
    let tur = 0;
    const oyna = async (benim, ad, kareler, n = 12) => {
      await yukle(ad);
      if (benim !== tur) return false;
      el.style.backgroundSize = `${n * 100}% 100%`;
      el.style.backgroundImage = `url(assets/${ad}.webp)`;
      for (const [kare, ms] of kareler) {
        el.style.backgroundPositionX = `${kare / (n - 1) * 100}%`;
        await bekle(ms);
        if (benim !== tur) return false;
      }
      return true;
    };
    return async (adimlar, dongu) => {
      const benim = ++tur;
      for (const a of adimlar) if (!await oyna(benim, ...a)) return;
      if (dur) return oyna(benim, dongu[0], [dongu[1][0]], dongu[2]);
      while (await oyna(benim, ...dongu));
    };
  };

  const $ = (id) => document.getElementById(id);
  const molly = oynatici($('molly')), rio = oynatici($('rio'));
  const MOLLY = ['molly-idle', IDLE], RIO = ['rio-idle', IDLE];
  molly([], MOLLY); rio([], RIO);

  let uyuyor = false;
  const uyut = document.querySelector('[data-is=uyut]');
  const kalkis = () => uyuyor ? [['molly-uyan', UYAN]] : [];
  const yaz = () => uyut.textContent = uyuyor ? 'Molly’yi uyandır' : 'Molly’yi uyut';
  document.querySelector('.dugmeler').addEventListener('click', (e) => {
    const is = e.target.dataset.is;
    if (is === 'pati') rio([['rio-lick', PATI]], RIO);
    if (is === 'besle') {
      const once = kalkis(); uyuyor = false; yaz();
      molly([...once, ['molly-kalk', KALK], ['molly-kap', KAP, 6], ['molly-eat', EAT], ['molly-eat', EAT], ['molly-kap', ters(KAP), 6], ['molly-kalk', ters(KALK)]], MOLLY);
    }
    if (is === 'uyut') {
      if (uyuyor) { const once = kalkis(); uyuyor = false; molly(once, MOLLY); }
      else { uyuyor = true; molly([['molly-uyan', ters(UYAN)]], ['molly-sleep', SLEEP]); }
      yaz();
    }
  });

  oynatici($('gezen'))([], ['rio-walk', sira(12, 60)]);
  oynatici($('uyuyan'))([], ['molly-sleep', SLEEP]);
  oynatici($('oturan'))([], RIO);
  addEventListener('load', () => ['molly-kalk', 'molly-kap', 'molly-eat', 'molly-uyan', 'rio-lick'].forEach(yukle));
}
