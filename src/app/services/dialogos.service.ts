import { inject, Injectable } from '@angular/core';
import { AlertController, ModalController } from '@ionic/angular/standalone';
import type { ComponentRef } from '@ionic/core';

import { DialogoLivreComponent, RegrasLivre } from '../compartilhado/dialogo-livre.component';
import { DialogoPingueComponent, RegrasPingue } from '../compartilhado/dialogo-pingue.component';
import { DialogoRodadaComponent } from '../compartilhado/dialogo-rodada.component';

/** Diálogos das telas de placar. Cancelar devolve false/null. */
@Injectable({ providedIn: 'root' })
export class DialogosService {
  private alertas = inject(AlertController);
  private modais = inject(ModalController);

  async confirmar(titulo: string, texto: string, ok = 'OK'): Promise<boolean> {
    const alerta = await this.alertas.create({
      header: titulo,
      message: texto,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: ok, role: 'confirm' }
      ]
    });
    await alerta.present();
    return (await alerta.onDidDismiss()).role === 'confirm';
  }

  async pedirNumero(titulo: string, rotulo: string, inicial: number): Promise<number | null> {
    const texto = await this.pedirTexto(titulo, rotulo, `${inicial}`, {
      inputmode: 'numeric',
      maxlength: 6
    });
    return texto !== null && /^\d+$/.test(texto) ? Number(texto) : null;
  }

  /** Nome de jogador/dupla; null se cancelar ou ficar vazio. */
  async pedirNome(inicial: string): Promise<string | null> {
    const nome = await this.pedirTexto('Nome', 'Nome', inicial, {
      maxlength: 16,
      autocapitalize: 'words'
    });
    return nome || null;
  }

  pedirRodada(numero: number, nomes: string[]): Promise<number[] | null> {
    return this.abrir<number[]>(DialogoRodadaComponent, { numero, nomes });
  }

  regrasLivre(atual: RegrasLivre): Promise<RegrasLivre | null> {
    return this.abrir<RegrasLivre>(DialogoLivreComponent, { atual });
  }

  regrasPingue(atual: RegrasPingue): Promise<RegrasPingue | null> {
    return this.abrir<RegrasPingue>(DialogoPingueComponent, { atual });
  }

  private async pedirTexto(
    titulo: string,
    rotulo: string,
    inicial: string,
    atributos: Record<string, string | number>
  ): Promise<string | null> {
    const alerta = await this.alertas.create({
      header: titulo,
      inputs: [{
        name: 'v',
        value: inicial,
        placeholder: rotulo,
        attributes: { enterkeyhint: 'done', ...atributos }
      }],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'OK', role: 'confirm' }
      ]
    });
    await alerta.present();
    const campo = alerta.querySelector('input');
    // a tecla de confirmar do teclado vale como OK
    campo?.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        alerta.dismiss({ values: { v: campo.value } }, 'confirm');
      }
    });
    campo?.focus();
    const { role, data } = await alerta.onDidDismiss();
    return role === 'confirm' ? String(data.values.v).trim() : null;
  }

  private async abrir<T>(
    component: ComponentRef,
    componentProps: Record<string, unknown>
  ): Promise<T | null> {
    const modal = await this.modais.create({ component, componentProps, cssClass: 'dialogo' });
    await modal.present();
    const { role, data } = await modal.onDidDismiss<T>();
    return role === 'confirm' && data !== undefined ? data : null;
  }
}
