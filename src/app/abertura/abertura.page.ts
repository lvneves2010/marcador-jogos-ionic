import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { IonContent, IonSpinner, NavController } from '@ionic/angular/standalone';

import { RodapeEmpresaComponent } from '../compartilhado/rodape-empresa.component';

@Component({
  selector: 'app-abertura',
  imports: [IonContent, IonSpinner, RodapeEmpresaComponent],
  template: `
    <ion-content>
      <div class="coluna centro" (click)="irParaMenu()">
        <div class="espaco"></div>
        <img src="assets/icone_app.png" alt="" />
        <h1>Marcador de Jogos</h1>
        <div class="espaco"></div>
        <ion-spinner name="crescent"></ion-spinner>
        <div class="espaco menor"></div>
        <app-rodape-empresa></app-rodape-empresa>
      </div>
    </ion-content>
  `,
  styles: `
    .centro { align-items: center; padding-bottom: var(--ion-safe-area-bottom, 0px); background: #fff; }
    .espaco { flex: 3; }
    .menor { flex: 1; }
    img { width: 160px; height: 160px; border-radius: 32px; }
    h1 { margin: 24px 0 0; font-size: 28px; font-weight: bold; color: #212121; }
    ion-spinner { color: #ffa000; }
  `
})
export class AberturaPage implements OnInit, OnDestroy {
  private nav = inject(NavController);
  private timer?: ReturnType<typeof setTimeout>;

  ngOnInit(): void {
    this.timer = setTimeout(() => this.irParaMenu(), 3000);
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
  }

  irParaMenu(): void {
    clearTimeout(this.timer);
    this.nav.navigateRoot('/menu');
  }
}
