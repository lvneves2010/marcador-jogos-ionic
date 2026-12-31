import { Component, Input } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { trophy } from 'ionicons/icons';

/**
 * Troféu com o número de partidas vencidas por um jogador na mesa atual.
 * Não ocupa espaço enquanto não houver vitória.
 */
@Component({
  selector: 'app-vitorias',
  imports: [IonIcon],
  template: `
    @if (total > 0) {
      <span class="trofeu" role="img"
        [attr.aria-label]="total === 1 ? '1 partida vencida' : total + ' partidas vencidas'">
        <ion-icon name="trophy" aria-hidden="true"></ion-icon>{{ total }}
      </span>
    }
  `,
  styles: `
    .trofeu {
      display: inline-flex; align-items: center; gap: 2px;
      font-size: 16px; font-weight: bold; color: #212121;
    }
    ion-icon { font-size: 18px; color: #ff8f00; }
  `
})
export class VitoriasComponent {
  @Input() total = 0;

  constructor() {
    addIcons({ trophy });
  }
}
