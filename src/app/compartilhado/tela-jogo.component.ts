import { booleanAttribute, Component, EventEmitter, Input, Output } from '@angular/core';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowUndo, refresh } from 'ionicons/icons';

import { RodapeEmpresaComponent } from './rodape-empresa.component';

/** Moldura das telas de placar: topo com voltar/desfazer/novo jogo e rodapé. */
@Component({
  selector: 'app-tela-jogo',
  imports: [
    IonBackButton, IonButton, IonButtons, IonContent, IonFooter, IonHeader, IonIcon, IonTitle,
    IonToolbar, RodapeEmpresaComponent
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/menu" text=""></ion-back-button>
        </ion-buttons>
        <ion-title>{{ titulo }}</ion-title>
        <ion-buttons slot="end">
          @if (comDesfazer) {
            <ion-button class="desfazer" [attr.aria-label]="rotuloDesfazer" [disabled]="!podeDesfazer"
              (click)="desfazer.emit()">
              <ion-icon slot="icon-only" name="arrow-undo"></ion-icon>
            </ion-button>
          }
          @if (!semBotaoNovo) {
            <ion-button class="novo" [attr.aria-label]="rotuloNovo" (click)="novo.emit()">
              <ion-icon slot="icon-only" name="refresh"></ion-icon>
            </ion-button>
          }
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <ng-content></ng-content>
    </ion-content>
    <ion-footer class="ion-no-border">
      <app-rodape-empresa compacto></app-rodape-empresa>
    </ion-footer>
  `,
  styles: ':host { display: contents; }'
})
export class TelaJogoComponent {
  @Input() titulo = '';
  @Input({ transform: booleanAttribute }) comDesfazer = true;
  @Input({ transform: booleanAttribute }) semBotaoNovo = false;
  @Input() podeDesfazer = false;
  @Input() rotuloDesfazer = 'Desfazer último ponto';
  @Input() rotuloNovo = 'Novo jogo';

  @Output() desfazer = new EventEmitter<void>();
  @Output() novo = new EventEmitter<void>();

  constructor() {
    addIcons({ arrowUndo, refresh });
  }
}
