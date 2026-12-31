import { Component, inject, ViewChild } from '@angular/core';
import { App } from '@capacitor/app';
import { IonApp, IonRouterOutlet, Platform } from '@ionic/angular/standalone';

import { AnunciosService } from './services/anuncios.service';

@Component({
  selector: 'app-root',
  imports: [IonApp, IonRouterOutlet],
  template: '<ion-app><ion-router-outlet></ion-router-outlet></ion-app>'
})
export class AppComponent {
  @ViewChild(IonRouterOutlet) private saida?: IonRouterOutlet;

  constructor() {
    // consentimento + SDK de anúncios em segundo plano (não atrasa a abertura)
    inject(AnunciosService).iniciar();

    // "voltar" do Android na primeira tela fecha o app
    inject(Platform).backButton.subscribeWithPriority(-1, () => {
      if (!this.saida?.canGoBack()) {
        App.exitApp();
      }
    });
  }
}
