import { Component, inject, Input, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  ModalController
} from '@ionic/angular/standalone';

export interface RegrasPingue {
  meta: number;
  melhorDe: number;
}

@Component({
  selector: 'app-dialogo-pingue',
  imports: [FormsModule, IonButton, IonLabel, IonSegment, IonSegmentButton],
  template: `
    <div class="corpo">
      <h2>Regras da partida</h2>
      <p>Pontos por game</p>
      <ion-segment [(ngModel)]="meta">
        @for (n of [11, 21]; track n) {
          <ion-segment-button [value]="n"><ion-label>{{ n }}</ion-label></ion-segment-button>
        }
      </ion-segment>
      <p>Partida em melhor de</p>
      <ion-segment [(ngModel)]="melhorDe">
        @for (n of [1, 3, 5, 7]; track n) {
          <ion-segment-button [value]="n"><ion-label>{{ n }}</ion-label></ion-segment-button>
        }
      </ion-segment>
      <div class="acoes">
        <ion-button fill="clear" (click)="cancelar()">Cancelar</ion-button>
        <ion-button fill="clear" (click)="ok()">OK</ion-button>
      </div>
    </div>
  `,
  styles: 'ion-segment-button { min-width: 0; }'
})
export class DialogoPingueComponent implements OnInit {
  private modais = inject(ModalController);

  @Input() atual!: RegrasPingue;

  meta = 11;
  melhorDe = 3;

  ngOnInit(): void {
    this.meta = this.atual.meta;
    this.melhorDe = this.atual.melhorDe;
  }

  ok(): void {
    this.modais.dismiss({ meta: this.meta, melhorDe: this.melhorDe }, 'confirm');
  }

  cancelar(): void {
    this.modais.dismiss(null, 'cancel');
  }
}
