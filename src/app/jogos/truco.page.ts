import { Component, inject, OnInit } from '@angular/core';
import { IonFab, IonFabButton, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowDown, arrowUp, refresh } from 'ionicons/icons';

import { TelaJogoComponent } from '../compartilhado/tela-jogo.component';
import { VitoriasComponent } from '../compartilhado/vitorias.component';
import { AnunciosService } from '../services/anuncios.service';
import { ArmazenamentoService } from '../services/armazenamento.service';
import { DialogosService } from '../services/dialogos.service';

const FIM = 12;

@Component({
  selector: 'app-truco',
  imports: [IonFab, IonFabButton, IonIcon, TelaJogoComponent, VitoriasComponent],
  template: `
    <app-tela-jogo titulo="Placar de Truco" [comDesfazer]="false" semBotaoNovo>
      <div class="coluna">
        @for (nome of nomes; track nome; let i = $index) {
          <section [class.eles]="i === 1">
            <div class="quem"><strong>{{ nome }}</strong><app-vitorias [total]="vitoriasDe(i)"></app-vitorias></div>
            <div class="pontos">{{ pontos[i] }}</div>
            <div class="botoes">
              <ion-fab-button class="sobe" [color]="cores[i]" [attr.aria-label]="'Somar ponto para ' + nome"
                (click)="somar(i, 1)">
                <ion-icon name="arrow-up"></ion-icon>
              </ion-fab-button>
              <ion-fab-button class="truco" [color]="cores[i]" (click)="somar(i, 3)">Truco</ion-fab-button>
              <ion-fab-button class="desce" [color]="cores[i]" [attr.aria-label]="'Tirar ponto de ' + nome"
                (click)="diminuir(i)">
                <ion-icon name="arrow-down"></ion-icon>
              </ion-fab-button>
            </div>
          </section>
        }
      </div>
      <ion-fab slot="fixed" vertical="bottom" horizontal="end">
        <ion-fab-button color="danger" class="novo" aria-label="novo jogo" (click)="novoJogo()">
          <ion-icon name="refresh"></ion-icon>
        </ion-fab-button>
      </ion-fab>
    </app-tela-jogo>
  `,
  styles: `
    .coluna { justify-content: space-evenly; align-items: center; }
    section { text-align: center; }
    .quem { display: flex; justify-content: center; gap: 6px; }
    .pontos { font-size: 57px; line-height: 1.2; }
    .botoes { display: flex; justify-content: center; }
    ion-fab-button { margin: 0; text-transform: uppercase; font-size: 14px; }
    ion-icon { font-size: 24px; }
  `
})
export class TrucoPage implements OnInit {
  private armazenamento = inject(ArmazenamentoService);
  private anuncios = inject(AnunciosService);
  private dialogos = inject(DialogosService);

  readonly nomes = ['Nós', 'Eles'];
  readonly cores = ['primary', 'danger'];

  pontos = [0, 0];
  /** partidas vencidas antes da atual, que só entra aqui no "novo jogo". */
  vitorias = [0, 0];

  pronto: Promise<void> = Promise.resolve();

  constructor() {
    addIcons({ arrowDown, arrowUp, refresh });
  }

  /** 0 = Nós, 1 = Eles; null se a partida não terminou. */
  get vencedor(): number | null {
    const i = this.pontos.findIndex(p => p >= FIM);
    return i < 0 ? null : i;
  }

  vitoriasDe(i: number): number {
    return this.vitorias[i] + (this.vencedor === i ? 1 : 0);
  }

  ngOnInit(): void {
    this.pronto = this.carregar();
  }

  private async carregar(): Promise<void> {
    this.pontos = [
      await this.armazenamento.ler('counter', 0),
      await this.armazenamento.ler('counter2', 0)
    ];
    this.vitorias = await this.armazenamento.ler('truco_vitorias', [0, 0]);
  }

  somar(i: number, quanto: number): void {
    if (this.vencedor !== null) {
      return;
    }
    this.pontos[i] = Math.min(FIM, this.pontos[i] + quanto);
    this.salvar();
  }

  diminuir(i: number): void {
    if (this.pontos[i] === 0) {
      return;
    }
    this.pontos[i]--;
    this.salvar();
  }

  async novoJogo(): Promise<void> {
    // placar já zerado: um novo "novo jogo" encerra a contagem de vitórias
    if (this.pontos.every(p => p === 0)) {
      if (this.vitorias.some(v => v > 0) && await this.dialogos.confirmar(
        'Zerar vitórias', 'Começar a contagem de partidas do zero?', 'Zerar')) {
        this.vitorias = [0, 0];
        this.salvar();
      }
      return;
    }
    const zerar = () => {
      const v = this.vencedor;
      if (v !== null) {
        this.vitorias[v]++;
      }
      this.pontos = [0, 0];
      this.salvar();
    };
    // depois de uma partida terminada é uma pausa natural: pode haver anúncio
    if (this.vencedor !== null) {
      this.anuncios.aoTerminarPartida(zerar);
    } else {
      zerar();
    }
  }

  private salvar(): void {
    this.armazenamento.salvar('counter', this.pontos[0]);
    this.armazenamento.salvar('counter2', this.pontos[1]);
    this.armazenamento.salvar('truco_vitorias', this.vitorias);
  }
}
