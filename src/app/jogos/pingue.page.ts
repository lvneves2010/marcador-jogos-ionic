import { Component, inject, OnInit } from '@angular/core';
import { IonButton, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { create, options, tennisball } from 'ionicons/icons';

import { TelaJogoComponent } from '../compartilhado/tela-jogo.component';
import { VitoriasComponent } from '../compartilhado/vitorias.component';
import { AnunciosService } from '../services/anuncios.service';
import { ArmazenamentoService } from '../services/armazenamento.service';
import { DialogosService } from '../services/dialogos.service';
import { PartidaPingue } from './partida-pingue';

@Component({
  selector: 'app-pingue',
  imports: [IonButton, IonIcon, TelaJogoComponent, VitoriasComponent],
  template: `
    <app-tela-jogo titulo="Pingue-pongue" rotuloNovo="Nova partida" [podeDesfazer]="pontos.length > 0"
      (desfazer)="desfazer()" (novo)="novaPartida()">
      @let p = partida;
      <div class="coluna">
        @if (p.vencedor === null) {
          <ion-button class="regras" fill="clear" (click)="configurar()">
            <ion-icon slot="start" name="options"></ion-icon>Games de {{ meta }} · melhor de {{ melhorDe }}
          </ion-button>
        } @else {
          <div class="anuncio-vencedor">{{ nomes[p.vencedor] }} venceu!</div>
        }
        @if (p.parciais.length) {
          <div class="parciais">{{ textoParciais(p) }}</div>
        }
        @for (j of [0, 1]; track j) {
          <!-- o lado inteiro é o botão de ponto: fácil de tocar no meio do jogo -->
          <div class="lado" role="button" [attr.aria-label]="'Ponto para ' + nomes[j]"
            [style.--cor]="cores[j]" [style.--fundo]="fundos[j]" [class.destaque]="p.vencedor === j" (click)="ponto(j)">
            <div class="quem">
              <button type="button" class="nome" (click)="$event.stopPropagation(); renomear(j)">
                <span>{{ nomes[j] }}</span><ion-icon name="create"></ion-icon>
              </button>
              <div class="games"><span>Games: {{ p.games[j] }}</span><app-vitorias [total]="vitoriasDe(j)"></app-vitorias></div>
              @if (p.vencedor === null && p.sacador === j) {
                <div class="saque"><ion-icon name="tennisball"></ion-icon>Saque</div>
              } @else if (pontos.length === 0 && p.sacador !== j) {
                <ion-button class="comecar" fill="outline" size="small"
                  (click)="$event.stopPropagation(); comecarSacando(j)">
                  <ion-icon slot="start" name="tennisball"></ion-icon>Começar sacando
                </ion-button>
              }
            </div>
            <div class="pontos">{{ p.placar[j] }}</div>
          </div>
        }
      </div>
    </app-tela-jogo>
  `,
  styles: `
    .coluna { padding-bottom: 8px; }
    .anuncio-vencedor { margin-top: 8px; text-align: center; font-size: 22px; font-weight: bold; }
    .parciais { text-align: center; color: #757575; padding-bottom: 4px; }
    .lado {
      flex: 1; min-height: 120px; container-type: size; display: flex; align-items: center;
      margin: 8px 16px 0; padding: 8px 16px; border: 2px solid var(--cor); border-radius: 12px;
      background: var(--fundo);
    }
    .destaque { background: #ffecb3; }
    .quem { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 4px; }
    .nome { color: var(--cor); }
    .games { display: flex; align-items: center; gap: 8px; }
    .saque { display: flex; align-items: center; gap: 4px; color: var(--cor); font-weight: bold; }
    .comecar { margin: 0; --color: var(--cor); --border-color: var(--cor); }
    .pontos {
      line-height: 1.1; font-weight: 500; color: var(--cor);
      font-size: 80px; /* WebView antiga: as linhas abaixo que ela não entender são ignoradas */
      font-size: clamp(48px, 14vh, 112px);
      font-size: clamp(48px, 70cqh, 140px);
    }
  `
})
export class PinguePage implements OnInit {
  private armazenamento = inject(ArmazenamentoService);
  private anuncios = inject(AnunciosService);
  private dialogos = inject(DialogosService);

  readonly cores = ['#2196f3', '#f44336'];
  /** as mesmas cores bem claras, sem depender de color-mix (WebView antiga) */
  readonly fundos = ['#f2f9fe', '#fef4f3'];

  nomes = ['Jogador 1', 'Jogador 2'];
  /** índice (0 ou 1) de quem fez cada ponto, em ordem. */
  pontos: number[] = [];
  meta = 11;
  melhorDe = 3;
  saqueInicial = 0;
  /** partidas vencidas antes da atual, que só entra aqui na "nova partida". */
  vitorias = [0, 0];

  pronto: Promise<void> = Promise.resolve();

  constructor() {
    addIcons({ create, options, tennisball });
  }

  get partida(): PartidaPingue {
    return new PartidaPingue(this.pontos, this.meta, this.melhorDe, this.saqueInicial);
  }

  vitoriasDe(j: number): number {
    return this.vitorias[j] + (this.partida.vencedor === j ? 1 : 0);
  }

  textoParciais(p: PartidaPingue): string {
    return p.parciais.map(([a, b]) => `${a}-${b}`).join('  ·  ');
  }

  private get temVitorias(): boolean {
    return this.vitorias.some(v => v > 0) || this.partida.vencedor !== null;
  }

  ngOnInit(): void {
    this.pronto = this.carregar();
  }

  private async carregar(): Promise<void> {
    const a = this.armazenamento;
    const nomes = await a.ler('pingue_nomes', this.nomes);
    const pontos = await a.ler<number[]>('pingue_pontos', []);
    this.meta = await a.ler('pingue_meta', 11);
    this.melhorDe = await a.ler('pingue_melhor_de', 3);
    this.saqueInicial = await a.ler('pingue_saque', 0);
    this.vitorias = await a.ler('pingue_vitorias', [0, 0]);
    this.nomes = nomes.length === 2 ? nomes : this.nomes;
    this.pontos = pontos.filter(p => p === 0 || p === 1);
  }

  ponto(j: number): void {
    if (this.partida.vencedor !== null) {
      return;
    }
    this.pontos.push(j);
    this.salvar();
  }

  desfazer(): void {
    if (this.pontos.pop() !== undefined) {
      this.salvar();
    }
  }

  comecarSacando(j: number): void {
    this.saqueInicial = j;
    this.salvar();
  }

  async novaPartida(): Promise<void> {
    // placar já zerado: uma nova "nova partida" encerra a contagem
    if (this.pontos.length === 0) {
      if (this.temVitorias && await this.dialogos.confirmar(
        'Zerar vitórias', 'Começar a contagem de partidas do zero?', 'Zerar')) {
        this.vitorias = [0, 0];
        this.salvar();
      }
      return;
    }
    const texto = this.partida.vencedor === null
      ? 'Zerar o placar?'
      : 'Começar a próxima partida? As vitórias são mantidas.';
    if (!await this.dialogos.confirmar('Nova partida', texto)) {
      return;
    }
    const terminada = this.partida.vencedor !== null;
    const zerar = () => {
      const v = this.partida.vencedor;
      if (v !== null) {
        this.vitorias[v]++;
      }
      this.pontos = [];
      this.salvar();
    };
    if (terminada) {
      this.anuncios.aoTerminarPartida(zerar);
    } else {
      zerar();
    }
  }

  async configurar(): Promise<void> {
    const regras = await this.dialogos.regrasPingue({ meta: this.meta, melhorDe: this.melhorDe });
    if (!regras || (regras.meta === this.meta && regras.melhorDe === this.melhorDe)) {
      return;
    }
    if (this.pontos.length > 0 && !await this.dialogos.confirmar(
      'Mudar as regras', 'O placar atual será zerado.')) {
      return;
    }
    this.meta = regras.meta;
    this.melhorDe = regras.melhorDe;
    this.pontos = [];
    this.salvar();
  }

  async renomear(j: number): Promise<void> {
    const nome = await this.dialogos.pedirNome(this.nomes[j]);
    if (nome === null || nome === this.nomes[j]) {
      return;
    }
    // outro nome = outra mesa: a contagem de vitórias recomeça
    const zeraVitorias = this.temVitorias;
    const terminada = this.partida.vencedor !== null;
    if (zeraVitorias && !await this.dialogos.confirmar('Trocar nome', terminada
      ? 'As vitórias de todos e o placar serão zerados.'
      : 'As vitórias de todos serão zeradas.')) {
      return;
    }
    this.nomes = this.nomes.map((n, i) => (i === j ? nome : n));
    if (zeraVitorias) {
      // uma partida já vencida pelo nome antigo também não conta
      if (terminada) {
        this.pontos = [];
      }
      this.vitorias = [0, 0];
    }
    this.salvar();
  }

  private salvar(): void {
    const a = this.armazenamento;
    a.salvar('pingue_nomes', this.nomes);
    a.salvar('pingue_pontos', this.pontos);
    a.salvar('pingue_meta', this.meta);
    a.salvar('pingue_melhor_de', this.melhorDe);
    a.salvar('pingue_saque', this.saqueInicial);
    a.salvar('pingue_vitorias', this.vitorias);
  }
}
