import { Component, OnInit } from '@angular/core';
import { NavController } from '@ionic/angular';
import { Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Storage } from '@ionic/storage-angular';
import { RutinaService } from 'src/app/services/rutina.service';
import { ProgresoService } from 'src/app/services/progreso.service';

@Component({
  selector: 'app-ejercicios',
  templateUrl: './ejercicios.component.html',
  styleUrls: ['./ejercicios.component.scss'],
  standalone: false,
})
export class EjerciciosComponent implements OnInit {
  ejercicioSeleccionado: any = null;
  ejercicios: any[] = [];
  id_usuario!: number;
  id_grupo: number = 0;
  id_rutina!: number;
  nombreGrupo: string = '';
  rutinaCompletada: boolean = false;
  rutinaIniciada: boolean = false;
  duracionTotal: number = 0;
  imagenEncabezado: string = '';

  constructor(
    private navCtrl: NavController,
    private location: Location,
    private route: ActivatedRoute,
    private storage: Storage,
    private rutinaService: RutinaService,
    private progresoService: ProgresoService
  ) {}

  async ngOnInit() {
    await this.storage.create();
    const idUser = await this.storage.get('id_member');
    if (!idUser) return;
    this.id_usuario = idUser;

    const idGrupoParam = this.route.snapshot.paramMap.get('id_grupo');
    this.id_grupo = idGrupoParam ? +idGrupoParam : 0;

    const nombresGrupo: any = {
      1: 'Pierna', 2: 'Brazo', 3: 'Hombro', 4: 'Espalda', 5: 'Pecho', 6: 'Abdomen'
    };
    this.nombreGrupo = nombresGrupo[this.id_grupo] || 'Grupo';
    this.imagenEncabezado = `assets/imgs/${this.id_grupo}.jpg`;

    await this.validarCompletadaPorTiempo();
    this.cargarRutina();
  }

  async validarCompletadaPorTiempo() {
    const ultima = await this.storage.get('ultima_completada_' + this.id_grupo);
    const minutosEspera = 5;
    if (ultima && (Date.now() - ultima) < (minutosEspera * 60 * 1000)) {
      this.rutinaCompletada = true;
      this.rutinaIniciada = false;
      this.ejercicios = [];
    }
  }

  cargarRutina() {
    this.rutinaService.obtenerRutinaActual(this.id_usuario, this.id_grupo).subscribe({
      next: (res) => {
        if (res.existe) {
          this.ejercicios = res.ejercicios;
          this.id_rutina = res.id_rutina;

          this.rutinaService.obtenerPreferencias(this.id_usuario).subscribe({
            next: (preferencias) => {
              this.duracionTotal = this.mapearDuracion(preferencias.duracion_entreno);
            }
          });

          this.verificarRutinaCompletada();
        } else {
          this.generarNuevaRutina();
        }
      },
      error: () => this.generarNuevaRutina()
    });
  }

  private async generarNuevaRutina() {
    try {
      const generoUsuario = await this.storage.get('id_genero') || 1;
      this.rutinaService.obtenerPreferencias(this.id_usuario).subscribe({
        next: (preferencias) => {
            const datosRutina = {
              id_member: this.id_usuario,
              tipo_ejercicio: preferencias.tipo_ejercicio,
              frecuencia_entreno: preferencias.frecuencia_entreno || 3,
              duracion_entreno: this.mapearDuracion(preferencias.duracion_entreno),
              alergia: preferencias.alergia || '',
              id_grupo: this.id_grupo,
              id_genero: generoUsuario
            };
          this.rutinaService.generarRutina(datosRutina).subscribe({
            next: () => this.cargarRutina(),
            error: (err) => this.mostrarErrorGeneracion(err)
          });
        },
        error: () => this.generarRutinaConDefectos(generoUsuario)
      });
    } catch (error) {
      console.error('❌ Error en generarNuevaRutina:', error);
    }
  }

  private async generarRutinaConDefectos(generoUsuario: number) {
    const datosRutina = {
      id_member: this.id_usuario,
      tipo_ejercicio: 2,
      frecuencia_entreno: 3,
      duracion_entreno: 45,
      alergia: '',
      id_grupo: this.id_grupo,
      id_genero: generoUsuario
    };
    this.rutinaService.generarRutina(datosRutina).subscribe({
      next: () => this.cargarRutina(),
      error: (err) => this.mostrarErrorGeneracion(err)
    });
  }

  private mostrarErrorGeneracion(error: any) {
    let mensaje = 'Error al generar rutina. ' + (error.error?.mensaje || error.message || 'Error desconocido.');
    if (error.error?.debug) console.log('🐛 Debug info:', error.error.debug);
    alert(mensaje);
  }

  async verificarRutinaCompletada() {
    try {
      const resp: any = await this.progresoService.obtenerProgresoHoy(this.id_usuario, this.id_grupo).toPromise();
      if (resp?.completada) {
        this.rutinaCompletada = true;
        this.rutinaIniciada = false;
        this.ejercicios = [];
        await this.storage.set('ultima_completada_' + this.id_grupo, Date.now());
      }
    } catch (error) {
      console.error('❌ Error al verificar rutina completada', error);
    }
  }

  iniciarRutina() {
    if (this.rutinaCompletada) {
      alert('¡Ya completaste esta rutina hoy! Deja descansar el músculo.');
      return;
    }
    this.rutinaIniciada = true;
  }

  marcarComoCompletada() {
    this.rutinaCompletada = true;
    this.rutinaIniciada = false;
    this.progresoService.marcarCompletada({
      id_member: this.id_usuario,
      id_rutina: this.id_rutina,
      id_grupo: this.id_grupo
    }).subscribe({
      next: async () => {
        await this.storage.set('ultima_completada_' + this.id_grupo, Date.now());

        // Refrescar progreso para Tab1
        this.progresoService.obtenerProgresoHoy(this.id_usuario, this.id_grupo).subscribe();
        alert('Rutina marcada como completada');

        this.ejercicios = [];
        this.navCtrl.navigateRoot('/tabs/tab1'); // <-- opcional: regresar automáticamente
      },
      error: () => {
        alert('Error al marcar rutina');
        this.rutinaCompletada = false;
      }
    });
  }

  mapearDuracion(texto: any): number {
    if (!texto) return 45;
    if (typeof texto === 'number') return texto;

    const str = texto.toString().trim().toLowerCase();

    const mapa: any = {
      '30': 30, '30min': 30, '30 minutos': 30,
      '45': 45, '45min': 45, '45 minutos': 45,
      '60': 60, '1h': 60, '1 hora': 60,
      '90': 90, '1.5h': 90, '1.5 horas': 90,
      '120': 120, '2h': 120, '2 horas': 120
    };

    return mapa[str] ?? (Number(str) || 45);
  }

  mapearTipo(valor: any): number {
  if (typeof valor === 'number') {
    return valor; 
  }

  const str = valor?.toString()?.trim()?.toLowerCase();
  const mapa: any = {
    'cardio': 1, 'pesas': 2, 'mixto': 3, 'funcional': 4
  };

  return mapa[str] || 2; 
}

  volver() {
    this.location.back();
  }

  abrirModal(
    nombre: string,
    series: string,
    duracion: string,
    imagen: string,
    descripcion: string,
    nivel: 'Fácil' | 'Intermedio' | 'Difícil',
    errores: string[] | string,
    instrucciones: string[] | string
  ) {
    this.ejercicioSeleccionado = {
      nombre, series, duracion, imagen, descripcion, nivel,
      errores: Array.isArray(errores) ? errores : (typeof errores === 'string' ? errores.split('.').map(e => e.trim()).filter(Boolean) : []),
      instrucciones: Array.isArray(instrucciones) ? instrucciones : (typeof instrucciones === 'string' ? instrucciones.split('.').map(e => e.trim()).filter(Boolean) : [])
    };
  }

  cerrarModal() {
    this.ejercicioSeleccionado = null;
  }

  mostrarMensajeDescanso(): boolean {
    return this.rutinaCompletada && !this.rutinaIniciada;
  }
}
