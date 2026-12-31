/**
 * Estado de uma partida de pingue-pongue, calculado a partir da lista de quem
 * fez cada ponto (assim desfazer é só tirar o último).
 *
 * Regras: game até `meta` (11 ou 21) com 2 de vantagem; partida em "melhor de
 * `melhorDe`" games. O saque troca a cada 2 pontos (5 no game de 21) e a cada
 * ponto depois do empate em 10×10 (20×20). Quem saca primeiro alterna a cada
 * game.
 */
export class PartidaPingue {
  /** pontos do game em andamento. */
  readonly placar = [0, 0];
  /** games vencidos por cada jogador. */
  readonly games = [0, 0];
  /** placar final de cada game já terminado. */
  readonly parciais: [number, number][] = [];
  /** quem venceu a partida, ou null se ainda não terminou. */
  vencedor: number | null = null;

  constructor(
    pontos: number[],
    readonly meta = 11,
    readonly melhorDe = 3,
    readonly saqueInicial = 0
  ) {
    const paraVencer = Math.floor(melhorDe / 2) + 1;
    for (const p of pontos) {
      if (this.vencedor !== null) {
        break;
      }
      this.placar[p]++;
      const [a, b] = this.placar;
      if ((a >= meta || b >= meta) && Math.abs(a - b) >= 2) {
        const g = a > b ? 0 : 1;
        this.games[g]++;
        this.parciais.push([a, b]);
        this.placar[0] = this.placar[1] = 0;
        if (this.games[g] >= paraVencer) {
          this.vencedor = g;
        }
      }
    }
  }

  /** quem saca o próximo ponto. */
  get sacador(): number {
    const primeiro = this.parciais.length % 2 === 0 ? this.saqueInicial : 1 - this.saqueInicial;
    const total = this.placar[0] + this.placar[1];
    const porVez = this.meta >= 21 ? 5 : 2;
    const empate = 2 * (this.meta - 1);
    const trocas = total < empate
      ? Math.floor(total / porVez)
      : Math.floor(empate / porVez) + (total - empate);
    return (primeiro + trocas) % 2;
  }
}
