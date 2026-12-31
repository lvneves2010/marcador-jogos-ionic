import { Component, inject, OnInit } from '@angular/core';
import { IonButton, IonFab, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { add, options } from 'ionicons/icons';

import { TelaJogoComponent } from '../compartilhado/tela-jogo.component';
import { AnunciosService } from '../services/anuncios.service';
import { ArmazenamentoService } from '../services/armazenamento.service';
import { DialogosService } from '../services/dialogos.service';

const nomesPadrao = (n: number) => Array.from({ length: n }, (_, i) => `Jogador ${i + 1}`);

/**
 * Placar genérico: 2 a 6 jogadores, pontos por rodada, meta opcional (0 = sem
 * meta) e escolha de quem vence (maior ou menor total).
 */
@Component({
  selector: 'app-livre',
  imports: [IonButton, IonFab, IonIcon, TelaJogoComponent],
  template: `
    <app-tela-jogo titulo="Placar Livre" rotuloDesfazer="Desfazer última rodada"
      [podeDesfazer]="rodadas.length > 0" (desfazer)="desfazer()" (novo)="novoJogo()">
      <div class="coluna">
        <ion-button class="regras" fill="clear" (click)="configurar()">
          <ion-icon slot="start" name="options"></ion-icon>{{ nomes.length }} jogadores · {{ resumoRegras }}
        </ion-button>
        @if (mensagem) {
          <div class="vencedor">{{ mensagem }}</div>
        }
        <div class="cabecalho">
          <span class="numero"></span>
          @for (nome of nomes; track $index; let j = $index) {
            <div class="jogador" [style.--cor]="cores[j]" [class.destaque]="vencedores?.includes(j)">
              <button type="button" class="nome" (click)="renomear(j)"><span>{{ nome }}</span></button>
              <div class="total">{{ totais[j] }}</div>
            </div>
          }
        </div>
        <hr />
        <div class="lista">
          @if (rodadas.length === 0) {
            <p class="vazio">Nenhuma rodada ainda</p>
          }
          <!-- mais recente no topo -->
          @for (r of rodadas.slice().reverse(); track $index) {
            <div class="rodada">
              <span class="numero">{{ rodadas.length - $index }}ª</span>
              @for (v of r; track $index; let j = $index) {
                <span class="pontos" [style.color]="cores[j]">{{ formatar(v) }}</span>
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
    .cabecalho { display: flex; padding: 8px 8px 0; }
    .numero { flex: none; width: 32px; color: #757575; }
    .jogador {
      flex: 1; min-width: 0; margin: 0 2px; padding: 4px 0; text-align: center;
      border-bottom: 3px solid var(--cor); border-radius: 8px; color: var(--cor);
    }
    .destaque { background: #ffecb3; }
    .nome { font-size: 14px; }
    .total { font-size: 28px; font-weight: 500; line-height: 48px; }
    hr { flex: none; width: 100%; height: 1px; margin: 8px 0 0; background: #e0e0e0; }
    .lista { flex: 1; overflow-y: auto; padding-bottom: 80px; }
    .vazio { text-align: center; }
    .rodada { display: flex; padding: 6px 8px; font-size: 16px; }
    .pontos { flex: 1; min-width: 0; text-align: center; }
  `
})
export class LivrePage implements OnInit {
  private armazenamento = inject(ArmazenamentoService);
  private anuncios = inject(AnunciosService);
  private dialogos = inject(DialogosService);

  readonly cores = ['#2196f3', '#f44336', '#4caf50', '#ff9800', '#9c27b0', '#009688'];

  nomes = nomesPadrao(2);
  /** cada rodada tem um valor por jogador, na ordem de `nomes`. */
  rodadas: number[][] = [];
  meta = 0;
  menorVence = false;

  pronto: Promise<void> = Promise.resolve();

  constructor() {
    addIcons({ add, options });
  }

  get totais(): number[] {
    return this.nomes.map((_, j) => this.rodadas.reduce((s, r) => s + r[j], 0));
  }

  /** Índices dos vencedores (mais de um = empate), ou null se não terminou. */
  get vencedores(): number[] | null {
    const t = this.totais;
    if (this.meta <= 0 || !t.some(v => v >= this.meta)) {
      return null;
    }
    const melhor = this.menorVence ? Math.min(...t) : Math.max(...t);
    return t.map((v, j) => (v === melhor ? j : -1)).filter(j => j >= 0);
  }

  get mensagem(): string | null {
    const v = this.vencedores;
    if (!v) {
      return null;
    }
    return v.length === 1
      ? `${this.nomes[v[0]]} venceu!`
      : `Empate: ${v.map(j => this.nomes[j]).join(', ')}`;
  }

  get resumoRegras(): string {
    const meta = this.meta > 0 ? `Até ${this.meta} pontos` : 'Sem meta';
    return `${meta} · ${this.menorVence ? 'menor vence' : 'maior vence'}`;
  }

  formatar(v: number): string {
    return v > 0 ? `+${v}` : `${v}`;
  }

  ngOnInit(): void {
    this.pronto = this.carregar();
  }

  private async carregar(): Promise<void> {
    const a = this.armazenamento;
    let nomes = await a.ler('livre_nomes', nomesPadrao(2));
    if (nomes.length < 2 || nomes.length > 6) {
      nomes = nomesPadrao(2);
    }
    const rodadas = await a.ler<number[][]>('livre_rodadas', []);
    this.meta = await a.ler('livre_meta', 0);
    this.menorVence = await a.ler('livre_menor_vence', false);
    this.nomes = nomes;
    this.rodadas = rodadas.filter(r => r.length === nomes.length);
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
    if (this.rodadas.length > 0 && !await this.dialogos.confirmar(
      'Novo jogo', 'Zerar o placar e apagar as rodadas?', 'Zerar')) {
      return;
    }
    const zerar = () => {
      this.rodadas = [];
      this.salvar();
    };
    if (this.vencedores) {
      this.anuncios.aoTerminarPartida(zerar);
    } else {
      zerar();
    }
  }

  async configurar(): Promise<void> {
    const regras = await this.dialogos.regrasLivre({
      qtd: this.nomes.length, meta: this.meta, menorVence: this.menorVence
    });
    if (!regras) {
      return;
    }
    const mudouQtd = regras.qtd !== this.nomes.length;
    if (mudouQtd && this.rodadas.length > 0 && !await this.dialogos.confirmar(
      `Mudar para ${regras.qtd} jogadores`, 'O placar atual será zerado.')) {
      return;
    }
    if (mudouQtd) {
      // mantém os nomes já escolhidos; completa com o padrão
      this.nomes = nomesPadrao(regras.qtd).map((p, j) => this.nomes[j] ?? p);
      this.rodadas = [];
    }
    this.meta = regras.meta;
    this.menorVence = regras.menorVence;
    this.salvar();
  }

  async renomear(j: number): Promise<void> {
    const nome = await this.dialogos.pedirNome(this.nomes[j]);
    if (nome !== null) {
      this.nomes[j] = nome;
      this.salvar();
    }
  }

  private salvar(): void {
    const a = this.armazenamento;
    a.salvar('livre_nomes', this.nomes);
    a.salvar('livre_rodadas', this.rodadas);
    a.salvar('livre_meta', this.meta);
    a.salvar('livre_menor_vence', this.menorVence);
  }
}
