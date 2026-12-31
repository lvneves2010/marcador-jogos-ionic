import { Component, inject, OnInit } from '@angular/core';
import {
  IonButton,
  IonFabButton,
  IonIcon,
  IonLabel,
  IonSegment,
  IonSegmentButton
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { add, create, flag, people } from 'ionicons/icons';

import { TelaJogoComponent } from '../compartilhado/tela-jogo.component';
import { VitoriasComponent } from '../compartilhado/vitorias.component';
import { AnunciosService } from '../services/anuncios.service';
import { ArmazenamentoService } from '../services/armazenamento.service';
import { DialogosService } from '../services/dialogos.service';

const META_PADRAO = 12;

const nomesPadrao = (n: number) =>
  n === 2 ? ['Nós', 'Eles'] : Array.from({ length: n }, (_, i) => `Jogador ${i + 1}`);

const zeros = (n: number) => Array<number>(n).fill(0);

/**
 * Dominó para 2 a 4 jogadores/duplas: cada toque no (+) soma 1 ponto. As
 * partidas vencidas se acumulam enquanto a mesa for a mesma: mudar um nome ou
 * a quantidade de jogadores zera a contagem.
 */
@Component({
  selector: 'app-domino',
  imports: [
    IonButton, IonFabButton, IonIcon, IonLabel, IonSegment, IonSegmentButton, TelaJogoComponent,
    VitoriasComponent
  ],
  template: `
    <app-tela-jogo titulo="Placar de Dominó" [podeDesfazer]="historico.length > 0"
      (desfazer)="desfazer()" (novo)="novoJogo()">
      <div class="coluna">
        @if (vencedor === null) {
          <ion-button class="regras" fill="clear" (click)="editarMeta()">
            <ion-icon slot="start" name="flag"></ion-icon>Jogo até {{ meta }} pontos
          </ion-button>
        } @else {
          <div class="anuncio-vencedor">{{ nomes[vencedor] }} venceu!</div>
        }
        @for (i of indices; track i) {
          <div class="linha" [style.--cor]="cores[i]" [class.destaque]="vencedor === i">
            <div class="quem">
              <button type="button" class="nome" (click)="renomear(i)">
                <span>{{ nomes[i] }}</span><ion-icon name="create"></ion-icon>
              </button>
              <app-vitorias [total]="vitoriasDe(i)"></app-vitorias>
            </div>
            <div class="pontos">{{ pontos[i] }}</div>
            <ion-fab-button class="mais" [disabled]="vencedor !== null"
              [attr.aria-label]="'Somar ponto para ' + nomes[i]" (click)="somar(i)">
              <ion-icon name="add"></ion-icon>
            </ion-fab-button>
          </div>
        }
        <div class="quantos">
          <ion-icon name="people"></ion-icon><span>Jogadores:</span>
          <ion-segment [value]="qtd">
            @for (n of [2, 3, 4]; track n) {
              <ion-segment-button [value]="n" (click)="mudarQtd(n)"><ion-label>{{ n }}</ion-label></ion-segment-button>
            }
          </ion-segment>
        </div>
      </div>
    </app-tela-jogo>
  `,
  styles: `
    .anuncio-vencedor { margin-top: 8px; text-align: center; font-size: 22px; font-weight: bold; }
    .linha {
      flex: 1; min-height: 76px; container-type: size; display: flex; align-items: center;
      margin: 8px 16px 0; padding: 0 16px; border: 2px solid var(--cor); border-radius: 12px;
    }
    .destaque { background: #ffecb3; }
    .quem {
      flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: flex-start;
      color: var(--cor);
    }
    .pontos {
      line-height: 1.1; font-weight: 500; color: var(--cor);
      font-size: 64px; /* WebView antiga: as linhas abaixo que ela não entender são ignoradas */
      font-size: clamp(36px, 9vh, 96px);
      font-size: clamp(36px, 60cqh, 120px);
    }
    .mais { flex: none; width: 64px; height: 64px; margin-left: 16px; --background: var(--cor); }
    .mais ion-icon { font-size: 36px; }
    .quantos { display: flex; align-items: center; gap: 8px; padding: 8px 16px; }
    .quantos ion-segment { flex: 1; }
    ion-segment-button { min-width: 0; }
  `
})
export class DominoPage implements OnInit {
  private armazenamento = inject(ArmazenamentoService);
  private anuncios = inject(AnunciosService);
  private dialogos = inject(DialogosService);

  readonly cores = ['#2196f3', '#f44336', '#4caf50', '#ff9800'];

  qtd = 2;
  meta = META_PADRAO;
  pontos = zeros(2);
  nomes = nomesPadrao(2);
  /** índices dos jogadores que pontuaram, em ordem (para desfazer). */
  historico: number[] = [];
  /** partidas vencidas antes da atual, que só entra aqui no "novo jogo". */
  vitorias = zeros(2);

  pronto: Promise<void> = Promise.resolve();

  constructor() {
    addIcons({ add, create, flag, people });
  }

  get indices(): number[] {
    return Array.from({ length: this.qtd }, (_, i) => i);
  }

  get vencedor(): number | null {
    const i = this.pontos.findIndex(p => p >= this.meta);
    return i < 0 ? null : i;
  }

  vitoriasDe(i: number): number {
    return this.vitorias[i] + (this.vencedor === i ? 1 : 0);
  }

  private get temVitorias(): boolean {
    return this.vitorias.some(v => v > 0) || this.vencedor !== null;
  }

  ngOnInit(): void {
    this.pronto = this.carregar();
  }

  private async carregar(): Promise<void> {
    const a = this.armazenamento;
    const qtd = Math.min(4, Math.max(2, await a.ler('domino_jogadores', 2)));
    const pontos = await a.ler<number[]>('domino_pontos', []);
    const nomes = await a.ler<string[]>('domino_nomes', []);
    const vitorias = await a.ler<number[]>('domino_vitorias', []);
    const historico = await a.ler<number[]>('domino_historico', []);
    const meta = await a.ler('domino_meta', META_PADRAO);
    this.qtd = qtd;
    this.meta = meta;
    this.pontos = pontos.length === qtd ? pontos : zeros(qtd);
    this.nomes = nomes.length === qtd ? nomes : nomesPadrao(qtd);
    this.vitorias = vitorias.length === qtd ? vitorias : zeros(qtd);
    this.historico = historico.filter(i => i < qtd);
  }

  somar(i: number): void {
    if (this.vencedor !== null) {
      return;
    }
    this.pontos[i]++;
    this.historico.push(i);
    this.salvar();
  }

  desfazer(): void {
    const i = this.historico.pop();
    if (i === undefined) {
      return;
    }
    if (this.pontos[i] > 0) {
      this.pontos[i]--;
    }
    this.salvar();
  }

  async novoJogo(): Promise<void> {
    // placar já zerado: um novo "novo jogo" encerra a contagem de vitórias
    if (this.historico.length === 0) {
      if (this.temVitorias && await this.dialogos.confirmar(
        'Zerar vitórias', 'Começar a contagem de partidas do zero?')) {
        this.vitorias = zeros(this.qtd);
        this.salvar();
      }
      return;
    }
    const texto = this.vencedor === null
      ? 'Zerar o placar de todos?'
      : 'Começar a próxima partida? As vitórias são mantidas.';
    if (!await this.dialogos.confirmar('Novo jogo', texto)) {
      return;
    }
    const zerar = () => {
      const v = this.vencedor;
      if (v !== null) {
        this.vitorias[v]++;
      }
      this.pontos = zeros(this.qtd);
      this.historico = [];
      this.salvar();
    };
    if (this.vencedor !== null) {
      this.anuncios.aoTerminarPartida(zerar);
    } else {
      zerar();
    }
  }

  async mudarQtd(qtd: number): Promise<void> {
    if (qtd === this.qtd) {
      return;
    }
    if ((this.historico.length > 0 || this.temVitorias) && !await this.dialogos.confirmar(
      `Mudar para ${qtd} jogadores`, 'O placar e as vitórias serão zerados.')) {
      this.reverterSegmento();
      return;
    }
    const antigos = nomesPadrao(this.qtd);
    const padrao = nomesPadrao(qtd);
    // mantém nomes já personalizados; completa com o padrão
    this.nomes = padrao.map((p, i) => {
      const atual = this.nomes[i];
      return atual === undefined || antigos.includes(atual) ? p : atual;
    });
    this.qtd = qtd;
    this.pontos = zeros(qtd);
    this.vitorias = zeros(qtd);
    this.historico = [];
    this.salvar();
  }

  /** o ion-segment marca o botão tocado mesmo quando o usuário cancela. */
  private reverterSegmento(): void {
    const segmento = document.querySelector('app-domino ion-segment') as HTMLIonSegmentElement | null;
    if (segmento) {
      segmento.value = this.qtd;
    }
  }

  async editarMeta(): Promise<void> {
    const nova = await this.dialogos.pedirNumero('Meta de pontos', 'Jogo termina em', this.meta);
    if (nova === null || nova <= 0) {
      return;
    }
    this.meta = nova;
    this.salvar();
  }

  async renomear(i: number): Promise<void> {
    const nome = await this.dialogos.pedirNome(this.nomes[i]);
    if (nome === null || nome === this.nomes[i]) {
      return;
    }
    // outro nome = outra mesa: a contagem de vitórias recomeça
    const zeraVitorias = this.temVitorias;
    const terminada = this.vencedor !== null;
    if (zeraVitorias && !await this.dialogos.confirmar('Trocar nome', terminada
      ? 'As vitórias de todos e o placar serão zerados.'
      : 'As vitórias de todos serão zeradas.')) {
      return;
    }
    this.nomes[i] = nome;
    if (zeraVitorias) {
      // uma partida já vencida pelo nome antigo também não conta
      if (terminada) {
        this.pontos = zeros(this.qtd);
        this.historico = [];
      }
      this.vitorias = zeros(this.qtd);
    }
    this.salvar();
  }

  private salvar(): void {
    const a = this.armazenamento;
    a.salvar('domino_jogadores', this.qtd);
    a.salvar('domino_meta', this.meta);
    a.salvar('domino_pontos', this.pontos);
    a.salvar('domino_nomes', this.nomes);
    a.salvar('domino_historico', this.historico);
    a.salvar('domino_vitorias', this.vitorias);
  }
}
