import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Storage } from '@ionic/storage-angular';
import { FormulariosService } from '../../services/formularios.service';

@Component({
  selector: 'app-dieta',
  templateUrl: './dieta.component.html',
  styleUrls: ['./dieta.component.scss'],
  standalone: false,
})
export class DietaComponent implements OnInit {
  dietaSeleccionada: string | null = null;
  isLoading: boolean = false;

  opcionesDieta = [
    { tipo: 'vegano', titulo: 'Vegano', descripcion: 'Persona que no consume ningún producto de origen animal' },
    { tipo: 'vegetariano', titulo: 'Vegetariano', descripcion: 'Persona que no come carne, pero puede consumir productos como lácteos y huevos.' },
    { tipo: 'omnivoro', titulo: 'Omnívoro', descripcion: 'Persona que consume tanto alimentos de origen animal como vegetal' },
    { tipo: 'libre', titulo: 'Sin restricciones', descripcion: 'Persona sin dieta específica' }
  ];

  constructor(
    private router: Router,
    private storage: Storage,
    private formulariosService: FormulariosService
  ) {}

  async ngOnInit() {
    await this.storage.create();
    const id_member = await this.storage.get('id_member');

    if (id_member) {
      this.formulariosService.verificarDieta({ id_member }).subscribe({
        next: (response: any) => {
          if (response?.tieneDieta) {
            console.log('✅ Usuario ya tiene dieta, redirigiendo a /datos');
            this.router.navigate(['/datos']);
          } else {
            console.log('ℹ️ Usuario no tiene dieta, mostrar formulario');
          }
        },
        error: (error) => {
          console.error('❌ Error al verificar dieta:', error);
          alert('Error al verificar dieta');
        }
      });
    }
  }

  seleccionarDieta(tipo: string) {
    this.dietaSeleccionada = tipo;
  }

  async continuar() {
    if (!this.dietaSeleccionada) {
      alert('Por favor selecciona un tipo de dieta');
      return;
    }

    this.isLoading = true;
    try {
      const id_member = await this.storage.get('id_member');
      const id_dieta = this.mapDietaToId(this.dietaSeleccionada);

      await this.formulariosService.guardarDieta({ id_member, id_dieta }).toPromise();
      
      this.router.navigate(['/datos']);
    } catch (error) {
      console.error('❌ Error al guardar dieta:', error);
      alert('Error al guardar la dieta');
    } finally {
      this.isLoading = false;
    }
  }

  mapDietaToId(dieta: string): number {
    switch (dieta) {
      case 'vegano': return 1;
      case 'vegetariano': return 2;
      case 'omnivoro': return 3;
      case 'libre': return 4;
      default: return 0;
    }
  }

  goBack() {
    this.router.navigate(['/login']);
  }
}
