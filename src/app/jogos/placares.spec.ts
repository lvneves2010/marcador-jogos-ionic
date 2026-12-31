import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular/standalone';
import { Type } from '@angular/core';

import { AnunciosService } from '../services/anuncios.service';
import { ArmazenamentoService } from '../services/armazenamento.service';
import { DialogosService } from '../services/dialogos.service';
import { DominoPage } from './domino.page';
import { LivrePage } from './livre.page';
import { PartidaPingue } from './partida-pingue';
import { PinguePage } from './pingue.page';
import { RodadasPage } from './rodadas.page';
import { TrucoPage } from './truco.page';

describe('placares', () => {
  let dialogos: jasmine.SpyObj<DialogosService>;

  beforeEach(() => {
    localStorage.clear();
    dialogos = jasmine.createSpyObj<DialogosService>('DialogosService', [
      'confirmar', 'pedirNome', 'pedirNumero', 'pedirRodada', 'regrasLivre', 'regrasPingue'
    ]);
    dialogos.confirmar.and.resolveTo(true);
    TestBed.configureTestingModule({
      providers: [
        provideIonicAngular(),
        provideRouter([]),
        { provide: DialogosService, useValue: dialogos },
        { provide: AnunciosService, useValue: { aoTerminarPartida: (f: () => void) => f() } },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ jogo: 'buraco' }) } }
        }
      ]
    });
  });

  async function abrir<T extends { pronto: Promise<void> }>(tipo: Type<T>) {
    const f = TestBed.createComponent(tipo);
    f.detectChanges();
    await f.componentInstance.pronto;
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    return {
      c: f.componentInstance,
      texto: () => {
        f.detectChanges();
        return el.textContent ?? '';
      },
      trofeus: () => {
        f.detectChanges();
        return el.querySelectorAll('.trofeu').length;
      }
    };
  }

  const salvo = (chave: string) => TestBed.inject(ArmazenamentoService).ler<unknown>(chave, null);

  const gravar = (dados: Record<string, unknown>) =>
    Promise.all(Object.entries(dados).map(
      ([k, v]) => TestBed.inject(ArmazenamentoService).salvar(k, v)));

  it('truco: conta a vitória, trava o outro lado e zera', async () => {
    await gravar({ counter: 11, counter2: 5 });
    const { c, trofeus } = await abrir(TrucoPage);
    c.somar(0, 1);
    expect(trofeus()).toBe(1);
    c.somar(1, 3);
    expect(c.pontos).toEqual([12, 5]);
    await c.novoJogo();
    expect(await salvo('truco_vitorias')).toEqual([1, 0]);
    expect(c.pontos).toEqual([0, 0]);
    await c.novoJogo();
    expect(await salvo('truco_vitorias')).toEqual([0, 0]);
    expect(trofeus()).toBe(0);
  });

  it('truco: o botão de 3 pontos para em 12', async () => {
    await gravar({ counter: 11 });
    const { c } = await abrir(TrucoPage);
    c.somar(0, 3);
    expect(c.pontos[0]).toBe(12);
  });

  it('dominó: desfaz, acumula vitórias e zera ao trocar nome', async () => {
    await gravar({ domino_meta: 1 });
    const { c, texto, trofeus } = await abrir(DominoPage);
    c.somar(0);
    expect(texto()).toContain('Nós venceu!');
    expect(trofeus()).toBe(1);
    c.desfazer();
    expect(trofeus()).toBe(0);
    for (let partida = 0; partida < 2; partida++) {
      c.somar(0);
      await c.novoJogo();
    }
    expect(await salvo('domino_vitorias')).toEqual([2, 0]);

    dialogos.pedirNome.and.resolveTo('Ana');
    dialogos.confirmar.and.resolveTo(false);
    await c.renomear(1);
    expect(c.nomes).toEqual(['Nós', 'Eles']);
    dialogos.confirmar.and.resolveTo(true);
    await c.renomear(1);
    expect(c.nomes).toEqual(['Nós', 'Ana']);
    expect(await salvo('domino_vitorias')).toEqual([0, 0]);
  });

  it('dominó: mudar a quantidade zera e mantém nomes personalizados', async () => {
    await gravar({ domino_nomes: ['Ana', 'Eles'], domino_vitorias: [3, 1] });
    const { c } = await abrir(DominoPage);
    await c.mudarQtd(4);
    expect(c.nomes).toEqual(['Ana', 'Jogador 2', 'Jogador 3', 'Jogador 4']);
    expect(await salvo('domino_vitorias')).toEqual([0, 0, 0, 0]);
  });

  it('buraco: lança, desfaz, acumula e zera com o placar vazio', async () => {
    const { c, texto, trofeus } = await abrir(RodadasPage);
    expect(texto()).toContain('Meta: 3000 pontos');
    dialogos.pedirRodada.and.resolveTo([850, -120]);
    await c.novaRodada();
    expect(await salvo('buraco_nos')).toEqual([850]);
    expect(await salvo('buraco_eles')).toEqual([-120]);
    c.desfazer();
    expect(texto()).toContain('Nenhuma rodada ainda');

    dialogos.pedirRodada.and.resolveTo([100, 3000]);
    await c.novaRodada();
    expect(texto()).toContain('Eles venceram!');
    expect(trofeus()).toBe(1);
    await c.novoJogo();
    expect(await salvo('buraco_vitorias')).toEqual([0, 1]);
    await c.novoJogo();
    expect(await salvo('buraco_vitorias')).toEqual([0, 0]);
  });

  const jogar = (seq: string, meta = 11, melhorDe = 3) =>
    new PartidaPingue([...seq].map(Number), meta, melhorDe);

  it('pingue-pongue: game exige 2 de vantagem', () => {
    expect(jogar('01'.repeat(10) + '0').placar).toEqual([11, 10]);
    const fechou = jogar('01'.repeat(10) + '00');
    expect(fechou.games).toEqual([1, 0]);
    expect(fechou.parciais).toEqual([[12, 10]]);
  });

  it('pingue-pongue: troca de saque', () => {
    expect(jogar('0').sacador).toBe(0);
    expect(jogar('01').sacador).toBe(1);
    expect(jogar('0110').sacador).toBe(0);
    const empate = '01'.repeat(10);
    expect(jogar(empate).sacador).toBe(0);
    expect(jogar(empate + '0').sacador).toBe(1);
    expect(jogar('0000', 21).sacador).toBe(0);
    expect(jogar('00000', 21).sacador).toBe(1);
  });

  it('pingue-pongue: melhor de 3', () => {
    const g = '0'.repeat(11);
    expect(jogar(g).sacador).toBe(1);
    const p = jogar(g + '1'.repeat(11) + g);
    expect(p.games).toEqual([2, 1]);
    expect(p.vencedor).toBe(0);
    expect(jogar(g + g + '1').placar).toEqual([0, 0]);
    expect(jogar(g, 11, 1).vencedor).toBe(0);
  });

  it('pingue-pongue: conta partidas vencidas', async () => {
    await gravar({ pingue_melhor_de: 1, pingue_pontos: Array(10).fill(0) });
    const { c, trofeus } = await abrir(PinguePage);
    c.ponto(0);
    expect(trofeus()).toBe(1);
    await c.novaPartida();
    expect(await salvo('pingue_vitorias')).toEqual([1, 0]);
    await c.novaPartida();
    expect(await salvo('pingue_vitorias')).toEqual([0, 0]);
  });

  it('placar livre: 3 jogadores, menor vence ao chegar na meta', async () => {
    const { c, texto } = await abrir(LivrePage);
    dialogos.regrasLivre.and.resolveTo({ qtd: 3, meta: 100, menorVence: true });
    await c.configurar();
    expect(texto()).toContain('3 jogadores · Até 100 pontos · menor vence');
    dialogos.pedirRodada.and.resolveTo([40, 10, 30]);
    await c.novaRodada();
    expect(texto()).not.toContain('venceu');
    dialogos.pedirRodada.and.resolveTo([70, 20, 5]);
    await c.novaRodada();
    expect(texto()).toContain('Jogador 2 venceu!');
    c.desfazer();
    expect(texto()).not.toContain('venceu!');
  });
});
