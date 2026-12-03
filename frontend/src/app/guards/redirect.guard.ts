import { Injectable } from '@angular/core';
import {
  CanActivate,
  Router
} from '@angular/router';
import { Storage } from '@ionic/storage-angular';
import { FormulariosService } from '../services/formularios.service';

@Injectable({
  providedIn: 'root'
})
export class RedirectGuard implements CanActivate {

  constructor(
    private storage: Storage,
    private router: Router,
    private formulariosService: FormulariosService
  ) {}

  async canActivate(): Promise<boolean> {
    await this.storage.create();
    const id_member = await this.storage.get('id_member');

    if (!id_member) {
      this.router.navigate(['/login']);
      return false;
    }

    try {
      // ✅ Verificamos dieta
      const dietaRes = await this.formulariosService.verificarDieta({ id_member }).toPromise() as { tieneDieta: boolean };
      if (!dietaRes?.tieneDieta) {
        this.router.navigate(['/dieta']);
        return false;
      }

      // ✅ Verificamos perfil
      const perfilRes = await this.formulariosService.verificarPerfil({ id_member }).toPromise() as { tienePerfil: boolean };
      if (!perfilRes?.tienePerfil) {
        this.router.navigate(['/datos']);
        return false;
      }

      // ✅ Verificamos rutina generada
      const rutinaRes = await this.formulariosService.verificarRutinaGenerada({ id_member }).toPromise() as { rutinaGenerada: boolean };
      if (!rutinaRes?.rutinaGenerada) {
        this.router.navigate(['/plan']);
        return false;
      }

      // ✅ Ya completó todo, puede ir a tab1
      this.router.navigate(['/tabs/tab1']);
      return false;

    } catch (error) {
      console.error('❌ Error en RedirectGuard:', error);
      this.router.navigate(['/login']);
      return false;
    }
  }
}

