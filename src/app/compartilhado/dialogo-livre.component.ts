import { Component, inject, Input, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonInput,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  ModalController
} from '@ionic/angular/standalone';

export interface RegrasLivre {
  qtd: number;
  meta: number;
  menorVence: boolean;
}

@Component({
  selector: 'app-dialogo-livre',
  imports: [FormsModule, IonButton, IonInput, IonLabel, IonSegment, IonSegmentButton],
  template: `
    <div class="corpo">
      <h2>Regras do jogo</h2>
      <p>Jogadores</p>
      <ion-segment [(ngModel)]="qtd">
        @for (n of [2, 3, 4, 5, 6]; track n) {
          <ion-segment-button [value]="n"><ion-label>{{ n }}</ion-label></ion-segment-button>
        }
      </ion-segment>
      <p>Quem vence</p>
      <ion-segment [(ngModel)]="vence">
        <ion-segment-button value="maior"><ion-label>Mais pontos</ion-label></ion-segment-button>
        <ion-segment-button value="menor"><ion-label>Menos pontos</ion-label></ion-segment-button>
      </ion-segment>
      <p></p>
      <ion-input fill="outline" labelPlacement="floating" label="Meta de pontos" inputmode="numeric"
        [maxlength]="6" helperText="O jogo termina quando alguém chegar nela. Vazio = sem meta."
        [(ngModel)]="meta"></ion-input>
      <div class="acoes">
        <ion-button fill="clear" (click)="cancelar()">Cancelar</ion-button>
        <ion-button fill="clear" (click)="ok()">OK</ion-button>
      </div>
    </div>
  `,
  styles: 'ion-segment-button { min-width: 0; }'
})
export class DialogoLivreComponent implements OnInit {
  private modais = inject(ModalController);

  @Input() atual!: RegrasLivre;

  qtd = 2;
  vence = 'maior';
  meta = '';

  ngOnInit(): void {
    this.qtd = this.atual.qtd;
    this.vence = this.atual.menorVence ? 'menor' : 'maior';
    this.meta = this.atual.meta > 0 ? `${this.atual.meta}` : '';
  }

  ok(): void {
    const meta = Number(String(this.meta).replace(/\D/g, '') || 0);
    const regras: RegrasLivre = { qtd: this.qtd, meta, menorVence: this.vence === 'menor' };
    this.modais.dismiss(regras, 'confirm');
  }

  cancelar(): void {
    this.modais.dismiss(null, 'cancel');
  }
}
