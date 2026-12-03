import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { Storage } from '@ionic/storage-angular';
import { FormulariosService } from '../../services/formularios.service';
import { RutinaService } from '../../services/rutina.service';

@Component({
  selector: 'app-plan',
  templateUrl: './plan.component.html',
  styleUrls: ['./plan.component.scss'],
  standalone: false,
})
export class PlanComponent implements OnInit {
  formulario!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private storage: Storage,
    private formulariosService: FormulariosService,
    private rutinaService: RutinaService
  ) {}

  async ngOnInit() {
    await this.storage.create();
    const id_member = await this.storage.get('id_member');

    if (id_member) {
      this.formulariosService.verificarRutinaGenerada({ id_member }).subscribe({
        next: (response) => {
          if (response.rutinaGenerada) {
            this.router.navigateByUrl('/tabs/tab1');
          }
        },
        error: (err) => {
          console.error('❌ Error al verificar rutina:', err);
        }
      });
    }

    this.formulario = this.fb.group({
      cuantasVeces: [''],
      cuantoTiempo: [''],
      tipoEjercicio: [''],
      casoSi: [''],
    });
  }

  mapearFrecuencia(valor: string): number {
    if (!valor) return 3;
    const partes = valor.split('-');
    if (partes.length === 2) {
      const min = parseInt(partes[0]);
      const max = parseInt(partes[1]);
      return Math.round((min + max) / 2);
    }
    return parseInt(valor);
  }

  mapearDuracion(valor: string): number {
    if (!valor) return 45;
    const texto = valor.trim().toLowerCase();

    const mapa: { [key: string]: number } = {
      '30': 30, '30min': 30, '30 minutos': 30,
      '45': 45, '45min': 45, '45 minutos': 45,
      '60': 60, '1h': 60, '1 hora': 60,
      '90': 90, '1.5h': 90, '1.5 horas': 90,
      '120': 120, '2h': 120, '2 horas': 120
    };

    return mapa[texto] ?? (Number(texto) || 45);
  }

  mapearTipo(valor: string): number {
    const num = Number(valor);
    if (!isNaN(num) && num >= 1 && num <= 4) return num;

    const clave = valor.trim().toLowerCase();
    const mapa: { [key: string]: number } = {
      'cardio': 1,
      'pesas': 2,
      'mixto': 3,
      'funcional': 4
    };

    return mapa[clave] ?? 2;
  }

  async generarRutina() {
    try {
      const id_member = await this.storage.get('id_member');
      if (!id_member) {
        alert('No se encontró el usuario. Por favor vuelve a iniciar sesión.');
        return;
      }

      let generoUsuario = await this.storage.get('id_genero');
      if (!generoUsuario) {
        generoUsuario = 1;
        console.log('⚠️ No se encontró género del usuario, usando masculino por defecto');
      }

      console.log('👤 Género del usuario:', generoUsuario);
      console.log('📝 Datos del formulario:', this.formulario.value);

      const rutina = {
        id_member: Number(id_member),
        frecuencia_entreno: this.mapearFrecuencia(this.formulario.value.cuantasVeces),
        duracion_entreno: this.mapearDuracion(this.formulario.value.cuantoTiempo),
        tipo_ejercicio: this.mapearTipo(this.formulario.value.tipoEjercicio),
        alergia: this.formulario.value.casoSi || ''
      };

      console.log('💾 Datos de rutina para guardar:', rutina);

      await this.formulariosService.guardarRutina(rutina).toPromise();
      console.log('✅ Preferencias guardadas exitosamente');

      const rutinaConGrupo = { 
        ...rutina, 
        id_grupo: 1,
        id_genero: generoUsuario
      };

      console.log('🚀 Generando rutina inicial con datos:', rutinaConGrupo);

      const response: any = await this.rutinaService.generarRutina(rutinaConGrupo).toPromise();
      console.log('✅ Rutina inicial generada:', response);

      const userData = await this.storage.get('userData') || {};

      if (response?.mensaje) {
        alert(response.mensaje);
        this.router.navigateByUrl('/tabs/tab1');
      }
    } catch (error: any) {
      console.error('❌ Error completo:', error);

      let mensajeError = 'Error al guardar o generar rutina. ';
      if (error.message) {
        mensajeError += error.message;
      } else if (error.error?.mensaje) {
        mensajeError += error.error.mensaje;
      } else {
        mensajeError += 'Inténtalo de nuevo.';
      }

      alert(mensajeError);
    }
  }

  async volver() {
    await this.storage.remove('id_usuario');
    this.router.navigate(['/login']);
  }
}
