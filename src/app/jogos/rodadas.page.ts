import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { IonButton, IonFab, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { add, flag } from 'ionicons/icons';

import { TelaJogoComponent } from '../compartilhado/tela-jogo.component';
import { VitoriasComponent } from '../compartilhado/vitorias.component';
import { AnunciosService } from '../services/anuncios.service';
import { ArmazenamentoService } from '../services/armazenamento.service';
import { DialogosService } from '../services/dialogos.service';

export const JOGOS_POR_RODADA: Record<string, { titulo: string; meta: number }> = {
  buraco: { titulo: 'Placar de Buraco', meta: 3000 },
  canastra: { titulo: 'Placar de Canastra', meta: 5000 },
  tranca: { titulo: 'Placar de Tranca', meta: 3000 }
};

/** "Nós × Eles" somando pontos rodada a rodada até a meta (buraco, canastra, tranca). */
@Component({
  selector: 'app-rodadas',
  imports: [IonButton, IonFab, IonIcon, TelaJogoComponent, VitoriasComponent],
  template: `
    <app-tela-jogo [titulo]="titulo" rotuloDesfazer="Desfazer última rodada"
      [podeDesfazer]="rodadas.length > 0" (desfazer)="desfazer()" (novo)="novoJogo()">
      <div class="coluna">
        <div class="totais">
          @for (nome of nomes; track nome; let i = $index) {
            <div class="total">
              <div class="quem"><strong>{{ nome }}</strong><app-vitorias [total]="vitoriasDe(i)"></app-vitorias></div>
              <div class="valor" [style.color]="cores[i]">{{ total(i) }}</div>
            </div>
          }
        </div>
        <ion-button class="regras" fill="clear" (click)="editarMeta()">
          <ion-icon slot="start" name="flag"></ion-icon>Meta: {{ meta }} pontos
        </ion-button>
        @if (resultado) {
          <div class="vencedor">{{ resultado }}</div>
        }
        <hr />
        <div class="lista">
          @if (rodadas.length === 0) {
            <p class="vazio">Nenhuma rodada ainda</p>
          }
          <!-- mais recente no topo -->
          @for (r of rodadas.slice().reverse(); track $index) {
            <div class="rodada">
              <span class="numero">{{ rodadas.length - $index }}ª</span>
              @for (v of r; track $index; let i = $index) {
                <span class="pontos" [style.color]="cores[i]">{{ formatar(v) }}</span>
              }
            </div>
          }
        </div>
      </div>
      <ion-fab slot="fixed" vertical="bottom" horizontal="end">
        <ion-button class="lancar" shape="round" (click)="novaRodada()">
          <ion-icon slot="start" name="add"></ion-icon>Rodada
        </ion-button>
      </ion-fab>
    </app-tela-jogo>
  `,
  styles: `
    .totais { display: flex; padding: 16px 16px 4px; text-align: center; }
    .total { flex: 1; }
    .quem { display: flex; justify-content: center; gap: 6px; font-size: 18px; }
    .valor { font-size: 45px; line-height: 1.2; }
    hr { flex: none; width: 100%; height: 1px; margin: 8px 0 0; background: #e0e0e0; }
    .lista { flex: 1; overflow-y: auto; padding-bottom: 80px; }
    .vazio { text-align: center; }
    .rodada { display: flex; padding: 8px 16px; font-size: 18px; }
    .numero { width: 40px; color: #757575; }
    .pontos { flex: 1; text-align: center; }
  `
})
export class RodadasPage implements OnInit {
  private armazenamento = inject(ArmazenamentoService);
  private anuncios = inject(AnunciosService);
  private dialogos = inject(DialogosService);
  private rota = inject(ActivatedRoute);

  readonly nomes = ['Nós', 'Eles'];
  readonly cores = ['#2196f3', '#f44336'];

  chave = 'buraco';
  titulo = '';
  meta = 3000;
  /** cada rodada é [nós, eles]. */
  rodadas: number[][] = [];
  /** partidas vencidas antes da atual, que só entra aqui no "novo jogo". */
  vitorias = [0, 0];

  pronto: Promise<void> = Promise.resolve();

  constructor() {
    addIcons({ add, flag });
  }

  total(i: number): number {
    return this.rodadas.reduce((s, r) => s + r[i], 0);
  }

  /** 0 = Nós, 1 = Eles; null se a partida não terminou ou empatou. */
  get vencedor(): number | null {
    const [nos, eles] = [this.total(0), this.total(1)];
    if ((nos < this.meta && eles < this.meta) || nos === eles) {
      return null;
    }
    return nos > eles ? 0 : 1;
  }

  get resultado(): string | null {
    const [nos, eles] = [this.total(0), this.total(1)];
    if (nos < this.meta && eles < this.meta) {
      return null;
    }
    if (nos === eles) {
      return 'Empate!';
    }
    return nos > eles ? 'Nós vencemos!' : 'Eles venceram!';
  }

  vitoriasDe(i: number): number {
    return this.vitorias[i] + (this.vencedor === i ? 1 : 0);
  }

  formatar(v: number): string {
    return v > 0 ? `+${v}` : `${v}`;
  }

  ngOnInit(): void {
    const jogo = this.rota.snapshot.paramMap.get('jogo') ?? '';
    this.chave = jogo in JOGOS_POR_RODADA ? jogo : 'buraco';
    this.titulo = JOGOS_POR_RODADA[this.chave].titulo;
    this.meta = JOGOS_POR_RODADA[this.chave].meta;
    this.pronto = this.carregar();
  }

  private async carregar(): Promise<void> {
    const a = this.armazenamento;
    const nos = await a.ler<number[]>(`${this.chave}_nos`, []);
    const eles = await a.ler<number[]>(`${this.chave}_eles`, []);
    this.vitorias = await a.ler(`${this.chave}_vitorias`, [0, 0]);
    this.meta = await a.ler(`${this.chave}_meta`, this.meta);
    this.rodadas = nos.map((v, i) => [v, eles[i] ?? 0]);
  }

  async novaRodada(): Promise<void> {
    const rodada = await this.dialogos.pedirRodada(this.rodadas.length + 1, this.nomes);
    if (rodada) {
      this.rodadas.push(rodada);
      this.salvar();
    }
  }

  desfazer(): void {
    if (this.rodadas.pop()) {
      this.salvar();
    }
  }

  async novoJogo(): Promise<void> {
    // placar já zerado: um novo "novo jogo" encerra a contagem de vitórias
    if (this.rodadas.length === 0 && this.vitorias.some(v => v > 0)) {
      if (await this.dialogos.confirmar(
        'Zerar vitórias', 'Começar a contagem de partidas do zero?', 'Zerar')) {
        this.vitorias = [0, 0];
        this.salvar();
      }
      return;
    }
    const texto = this.vencedor === null
      ? 'Zerar o placar e apagar as rodadas?'
      : 'Começar a próxima partida? As vitórias são mantidas.';
    if (!await this.dialogos.confirmar('Novo jogo', texto, 'Zerar')) {
      return;
    }
    const terminada = this.resultado !== null;
    const zerar = () => {
      const v = this.vencedor;
      if (v !== null) {
        this.vitorias[v]++;
      }
      this.rodadas = [];
      this.salvar();
    };
    if (terminada) {
      this.anuncios.aoTerminarPartida(zerar);
    } else {
      zerar();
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

  private salvar(): void {
    const a = this.armazenamento;
    a.salvar(`${this.chave}_nos`, this.rodadas.map(r => r[0]));
    a.salvar(`${this.chave}_eles`, this.rodadas.map(r => r[1]));
    a.salvar(`${this.chave}_meta`, this.meta);
    a.salvar(`${this.chave}_vitorias`, this.vitorias);
  }
}
