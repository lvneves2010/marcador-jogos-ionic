import { inject, Injectable, NgZone } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import {
  AdMob,
  AdmobConsentStatus,
  BannerAdPluginEvents,
  BannerAdPosition,
  BannerAdSize,
  InterstitialAdPluginEvents
} from '@capacitor-community/admob';
import { BehaviorSubject } from 'rxjs';

import { environment } from '../../environments/environment';

/** IDs de teste do Google (seguros para desenvolver). */
const BANNER_TESTE = 'ca-app-pub-3940256099942544/6300978111';
const INTERSTITIAL_TESTE = 'ca-app-pub-3940256099942544/1033173712';

/** Intervalo mínimo entre interstitials (e desde a abertura do app). */
const INTERVALO_MS = 180_000;
const NOVA_TENTATIVA_MS = 60_000;

/**
 * Publicidade (Google AdMob): consentimento UMP (GDPR/LGPD) → inicializa o SDK
 * → banner ancorado embaixo. O interstitial só aparece ao começar um novo jogo
 * depois de uma partida TERMINADA. Na web (ng serve) não faz nada.
 */
@Injectable({ providedIn: 'root' })
export class AnunciosService {
  private zone = inject(NgZone);

  /** true quando o usuário precisa ter acesso às opções de privacidade (ex.: GDPR). */
  readonly precisaOpcoesPrivacidade$ = new BehaviorSubject<boolean>(false);

  private iniciando?: Promise<boolean>;
  private bannerVisivel = false;
  private interstitialPronto = false;
  private carregandoInterstitial = false;
  private ultimoInterstitial = Date.now(); // nada de tela cheia logo ao abrir
  private aoFecharAnuncio?: () => void;

  iniciar(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) {
      return Promise.resolve(false);
    }
    this.iniciando ??= this.iniciarSdk().catch(err => {
      console.error('Anúncios indisponíveis', err);
      this.iniciando = undefined; // tenta de novo na próxima vez
      return false;
    });
    return this.iniciando;
  }

  async mostrarBanner(): Promise<void> {
    if (this.bannerVisivel || !(await this.iniciar())) {
      return;
    }
    this.bannerVisivel = true;
    await AdMob.addListener(BannerAdPluginEvents.SizeChanged, t => this.reservarEspaco(t.height));
    await AdMob.addListener(BannerAdPluginEvents.FailedToLoad, () => {
      this.reservarEspaco(0);
      setTimeout(() => this.carregarBanner(), NOVA_TENTATIVA_MS);
    });
    await this.carregarBanner();
  }

  /**
   * Chama [continuar] sempre: depois que o anúncio fecha, ou na hora se não
   * houver anúncio carregado ou ainda for cedo para outro.
   */
  aoTerminarPartida(continuar: () => void): void {
    const cedoDemais = Date.now() - this.ultimoInterstitial < INTERVALO_MS;
    if (!this.interstitialPronto || cedoDemais) {
      this.carregarInterstitial();
      continuar();
      return;
    }
    this.interstitialPronto = false;
    this.aoFecharAnuncio = continuar;
    AdMob.showInterstitial().catch(() => this.fimDoAnuncio());
  }

  async abrirOpcoesPrivacidade(): Promise<void> {
    await AdMob.showPrivacyOptionsForm();
    await this.atualizarStatusPrivacidade();
  }

  private async carregarBanner(): Promise<void> {
    const { id, teste } = this.bloco(environment.admobBannerAndroid, BANNER_TESTE);
    await AdMob.showBanner({
      adId: id,
      isTesting: teste,
      adSize: BannerAdSize.BANNER, // 320×50
      position: BannerAdPosition.BOTTOM_CENTER,
      margin: 0
    });
  }

  private async carregarInterstitial(): Promise<void> {
    if (this.interstitialPronto || this.carregandoInterstitial || !(await this.iniciar())) {
      return;
    }
    this.carregandoInterstitial = true;
    const { id, teste } = this.bloco(environment.admobInterstitialAndroid, INTERSTITIAL_TESTE);
    try {
      await AdMob.prepareInterstitial({ adId: id, isTesting: teste });
      this.interstitialPronto = true;
    } catch {
      // sem anúncio agora: tenta de novo na próxima partida
    }
    this.carregandoInterstitial = false;
  }

  private bloco(real: string, deTeste: string): { id: string; teste: boolean } {
    const teste = !environment.production || !real;
    return { id: teste ? deTeste : real, teste };
  }

  private fimDoAnuncio(): void {
    const continuar = this.aoFecharAnuncio;
    this.aoFecharAnuncio = undefined;
    if (continuar) {
      this.zone.run(continuar);
    }
    this.carregarInterstitial();
  }

  private async iniciarSdk(): Promise<boolean> {
    let info = await AdMob.requestConsentInfo();
    if (info.isConsentFormAvailable && info.status === AdmobConsentStatus.REQUIRED) {
      info = await AdMob.showConsentForm();
    }
    await this.atualizarStatusPrivacidade();
    if (!info.canRequestAds) {
      return false;
    }
    await AdMob.initialize();
    await AdMob.addListener(InterstitialAdPluginEvents.Dismissed, () => {
      this.ultimoInterstitial = Date.now();
      this.fimDoAnuncio();
    });
    await AdMob.addListener(InterstitialAdPluginEvents.FailedToShow, () => this.fimDoAnuncio());
    setTimeout(() => this.carregarInterstitial());
    return true;
  }

  private async atualizarStatusPrivacidade(): Promise<void> {
    const info = await AdMob.requestConsentInfo();
    this.zone.run(() =>
      this.precisaOpcoesPrivacidade$.next(
        String(info.privacyOptionsRequirementStatus) === 'REQUIRED'
      )
    );
  }

  private reservarEspaco(alturaPx: number): void {
    document.documentElement.style.setProperty('--altura-anuncio', `${Math.ceil(alturaPx)}px`);
    document.documentElement.classList.toggle('com-anuncio', alturaPx > 0);
  }
}
