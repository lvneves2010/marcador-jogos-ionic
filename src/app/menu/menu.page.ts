import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonCard,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonTitle,
  IonToolbar
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  albums,
  copy,
  create,
  grid,
  layers,
  lockClosed,
  shieldCheckmarkOutline,
  tennisball
} from 'ionicons/icons';

import { RodapeEmpresaComponent } from '../compartilhado/rodape-empresa.component';
import { AnunciosService } from '../services/anuncios.service';

@Component({
  selector: 'app-menu',
  imports: [
    AsyncPipe, RouterLink, IonButton, IonButtons, IonCard, IonContent, IonFooter, IonHeader,
    IonIcon, IonItem, IonLabel, IonTitle, IonToolbar, RodapeEmpresaComponent
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Marcador de Jogos</ion-title>
        @if (anuncios.precisaOpcoesPrivacidade$ | async) {
          <ion-buttons slot="end">
            <ion-button aria-label="Privacidade e anúncios" (click)="anuncios.abrirOpcoesPrivacidade()">
              <ion-icon slot="icon-only" name="shield-checkmark-outline"></ion-icon>
            </ion-button>
          </ion-buttons>
        }
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <h2>Escolha o placar</h2>
      @for (j of jogos; track j.titulo) {
        <ion-card>
          <ion-item lines="none" [routerLink]="j.rota" [detail]="true">
            <span class="bola" slot="start" [style.background]="j.cor">
              <ion-icon [name]="j.icone" aria-hidden="true"></ion-icon>
            </span>
            <ion-label>
              <h3>{{ j.titulo }}</h3>
              <p>{{ j.descricao }}</p>
            </ion-label>
          </ion-item>
        </ion-card>
      }
    </ion-content>
    <ion-footer class="ion-no-border">
      <app-rodape-empresa compacto></app-rodape-empresa>
    </ion-footer>
  `,
  styles: `
    h2 { margin: 0 0 12px; font-size: 20px; }
    ion-card { margin: 0 0 12px; border-radius: 12px; }
    ion-item { --padding-top: 8px; --padding-bottom: 8px; }
    h3 { font-size: 20px; font-weight: bold; }
    .bola {
      display: flex; align-items: center; justify-content: center;
      width: 52px; height: 52px; border-radius: 50%; color: #fff; font-size: 28px;
    }
  `
})
export class MenuPage {
  readonly anuncios = inject(AnunciosService);

  readonly jogos = [
    { titulo: 'Truco', descricao: 'Nós × Eles, até 12 pontos', icone: 'albums', cor: '#2196f3', rota: '/truco' },
    { titulo: 'Buraco', descricao: 'Pontos por rodada, até 3000', icone: 'layers', cor: '#388e3c', rota: '/rodadas/buraco' },
    { titulo: 'Canastra', descricao: 'Pontos por rodada, até 5000', icone: 'copy', cor: '#9c27b0', rota: '/rodadas/canastra' },
    { titulo: 'Tranca', descricao: 'Pontos por rodada, até 3000', icone: 'lock-closed', cor: '#795548', rota: '/rodadas/tranca' },
    { titulo: 'Dominó', descricao: '2 a 4 jogadores, até 12 pontos', icone: 'grid', cor: '#ff5722', rota: '/domino' },
    { titulo: 'Pingue-pongue', descricao: 'Games de 11, com vez do saque', icone: 'tennisball', cor: '#009688', rota: '/pingue-pongue' },
    { titulo: 'Placar livre', descricao: 'Até 6 jogadores, regras livres', icone: 'create', cor: '#607d8b', rota: '/livre' }
  ];

  constructor() {
    addIcons({ albums, copy, create, grid, layers, lockClosed, shieldCheckmarkOutline, tennisball });
  }

  ionViewDidEnter(): void {
    this.anuncios.mostrarBanner();
  }
}
