import { Component, ElementRef, inject, Input, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonButton, IonInput, ModalController } from '@ionic/angular/standalone';

/**
 * Pontos de uma rodada, um campo por jogador. O botão ± existe porque muitos
 * teclados numéricos não têm o sinal de menos.
 */
@Component({
  selector: 'app-dialogo-rodada',
  imports: [FormsModule, IonButton, IonInput],
  template: `
    <div class="corpo">
      <h2>{{ numero }}ª rodada</h2>
      @for (campo of campos; track $index; let i = $index; let ultimo = $last) {
        <div class="campo">
          <button type="button" class="sinal" tabindex="-1" aria-label="Trocar sinal"
            [class.negativo]="campo.negativo" (click)="campo.negativo = !campo.negativo">
            {{ campo.negativo ? '−' : '+' }}
          </button>
          <ion-input fill="outline" labelPlacement="floating" inputmode="numeric" placeholder="0"
            [label]="nomes[i]" [maxlength]="6" [enterkeyhint]="ultimo ? 'done' : 'next'"
            [(ngModel)]="campo.texto" (ionInput)="soDigitos(campo, $event.target)"
            (keydown.enter)="ultimo ? lancar() : proximo(i)"></ion-input>
        </div>
      }
      <div class="acoes">
        <ion-button fill="clear" (click)="cancelar()">Cancelar</ion-button>
        <ion-button fill="clear" (click)="lancar()">Lançar</ion-button>
      </div>
    </div>
  `,
  styles: `
    .campo { display: flex; align-items: center; gap: 8px; margin-top: 12px; }
    ion-input { flex: 1; }
    .sinal {
      flex: none; width: 48px; height: 48px; border-radius: 50%; background: none;
      border: 2px solid #4caf50; color: #4caf50; font-size: 24px; font-weight: bold;
    }
    .sinal.negativo { border-color: #f44336; color: #f44336; }
  `
})
export class DialogoRodadaComponent implements OnInit {
  private modais = inject(ModalController);
  private raiz = inject<ElementRef<HTMLElement>>(ElementRef);

  @Input() numero = 1;
  @Input() nomes: string[] = [];

  campos: { texto: string; negativo: boolean }[] = [];

  ngOnInit(): void {
    this.campos = this.nomes.map(() => ({ texto: '', negativo: false }));
  }

  /** abre já digitando no primeiro jogador */
  ionViewDidEnter(): void {
    this.raiz.nativeElement.querySelector('ion-input')?.setFocus();
  }

  soDigitos(campo: { texto: string }, alvo: unknown): void {
    const input = alvo as HTMLIonInputElement;
    const limpo = String(input.value ?? '').replace(/\D/g, '');
    input.value = campo.texto = limpo;
  }

  proximo(i: number): void {
    this.raiz.nativeElement.querySelectorAll('ion-input')[i + 1]?.setFocus();
  }

  lancar(): void {
    const valores = this.campos.map(c => (c.negativo ? -1 : 1) * Number(c.texto || 0) || 0);
    this.modais.dismiss(valores, 'confirm');
  }

  cancelar(): void {
    this.modais.dismiss(null, 'cancel');
  }
}
