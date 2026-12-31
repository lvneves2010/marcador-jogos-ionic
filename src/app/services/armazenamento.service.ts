import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

/**
 * Placares salvos no aparelho (SharedPreferences no Android, localStorage no
 * navegador), em JSON. As gravações passam por uma fila para não se perderem
 * nem chegarem fora de ordem em toques rápidos.
 */
@Injectable({ providedIn: 'root' })
export class ArmazenamentoService {
  private fila: Promise<unknown> = Promise.resolve();

  async ler<T>(chave: string, padrao: T): Promise<T> {
    await this.fila;
    const { value } = await Preferences.get({ key: chave });
    if (value === null) {
      return padrao;
    }
    try {
      return JSON.parse(value) as T;
    } catch {
      return padrao;
    }
  }

  salvar(chave: string, valor: unknown): Promise<unknown> {
    const json = JSON.stringify(valor);
    this.fila = this.fila
      .then(() => Preferences.set({ key: chave, value: json }))
      .catch(err => console.error('Falha ao salvar', chave, err));
    return this.fila;
  }
}
