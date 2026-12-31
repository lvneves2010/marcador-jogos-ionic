import { booleanAttribute, Component, Input } from '@angular/core';

import { environment } from '../../environments/environment';

/**
 * Rodapé discreto com o logo da HSI ao lado do nome e da versão. [compacto]
 * mostra só o logo e o número (telas internas).
 */
@Component({
  selector: 'app-rodape-empresa',
  template: `
    <div class="rodape" [class.compacto]="compacto">
      <img src="assets/logo_hsi.png" alt="" />
      @if (compacto) {
        <span>{{ versao }}</span>
      } @else {
        <span>Help Soluções em Informática<br />versão {{ versao }}</span>
      }
    </div>
  `,
  styles: `
    .rodape {
      display: flex; align-items: center; justify-content: center; gap: 8px;
      padding: 10px 0; opacity: 0.75; font-size: 12px; color: #424242;
    }
    img { width: 26px; height: 26px; }
    .compacto { gap: 6px; padding: 6px 0 calc(6px + var(--ion-safe-area-bottom, 0px)); }
    .compacto img { width: 20px; height: 20px; }
  `
})
export class RodapeEmpresaComponent {
  @Input({ transform: booleanAttribute }) compacto = false;

  readonly versao = environment.appVersion;
}
