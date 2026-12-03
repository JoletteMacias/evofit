import { environment } from 'src/environments/environment';
import { Component, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Storage } from '@ionic/storage-angular';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-tab1',
  templateUrl: './tab1.page.html',
  styleUrls: ['./tab1.page.scss'],
  standalone: false,
})
export class Tab1Page implements OnDestroy {
  nombreUsuario: string = '';
  id_member: number = 0;
  rutina: any = null;
  progresoSemanal: any[] = [];
  notificaciones: any[] = [];
  duracionEntreno: number | null = null;
  nivelActual: string = '---';
  notificacionTimer: any;

  constructor(
    private router: Router,
    private storage: Storage,
    private http: HttpClient
  ) {}
  async initStorage() {
    await this.storage.create();
    const nombre = await this.storage.get('nombreUsuario');
    if (nombre) {
      this.nombreUsuario = nombre;
    }
  }


  async ionViewWillEnter() {
    this.cargarNombreDesdeStorage();

    await this.storage.create();

    const nombre = await this.storage.get('nombreUsuario');
    if (nombre) this.nombreUsuario = nombre;

    const id = await this.storage.get('id_member');
    if (id) {
      this.id_member = id;
      this.cargarDatos();
    } else {
      this.router.navigate(['/login']);
      return;
    }

    if (this.notificacionTimer) {
      clearInterval(this.notificacionTimer);
    }
    this.notificacionTimer = setInterval(() => {
      this.generarNotificaciones();
    }, 5 * 60 * 1000); // cada 5 minutos
  }

  cargarDatos() {
    this.cargarProgreso();
    this.cargarPreferencias();
    this.cargarNivel();
  }

  cargarProgreso() {
    this.http.get(`${environment.apiUrl}/api/progreso/progreso-semanal/${this.id_member}`).subscribe({
      next: (res: any) => {
        this.progresoSemanal = res.progreso || [];
        console.log('📊 Progreso semanal recibido:', this.progresoSemanal);
        this.generarNotificaciones(); // 🔁 Actualiza las notificaciones tras cargar progreso
      },
      error: (err) => {
        console.error('❌ Error cargando progreso:', err);
        this.progresoSemanal = [];
      }
    });
  }

  cargarPreferencias() {
    this.http.get(`${environment.apiUrl}/api/rutinas/preferencias/${this.id_member}`).subscribe({
      next: (res: any) => {
        if (res?.existe) {
          this.duracionEntreno = res.duracion_entreno || null;
        }
      },
      error: (err) => {
        console.error('❌ Error cargando preferencias:', err);
      }
    });
  }

  cargarNivel() {
    this.http.get(`${environment.apiUrl}/api/progreso/contar-completadas/${this.id_member}`).subscribe({
      next: (res: any) => {
        const completadas = res.total || 0;
        if (completadas >= 30) {
          this.nivelActual = 'Avanzado';
        } else if (completadas >= 15) {
          this.nivelActual = 'Intermedio';
        } else {
          this.nivelActual = 'Fácil';
        }
      },
      error: (err) => {
        console.error('❌ Error cargando nivel:', err);
      }
    });
  }

  generarNotificaciones() {
    this.notificaciones = [];

    const hoy = new Date();
    let diaMysql = hoy.getDay(); // Domingo = 0
    diaMysql = diaMysql === 0 ? 7 : diaMysql; // Ajuste para que Domingo sea 7

    const algunaCompletada = this.progresoSemanal.some(p => Number(p.dia) === diaMysql && p.completada === 1);

    if (!algunaCompletada) {
      this.notificaciones.push({
        icono: 'notifications-outline',
        titulo: 'Tienes una rutina pendiente',
        mensaje: 'No olvides completar tu entrenamiento de hoy.'
      });
    }

    const yaExisteHidratacion = this.notificaciones.some(n => n.titulo.includes('hidratarte'));
    if (!yaExisteHidratacion) {
      this.notificaciones.push({
        icono: 'water-outline',
        titulo: 'Es momento de hidratarte',
        mensaje: 'Bebe un vaso de agua ahora'
      });
    }

    const yaExistePeso = this.notificaciones.some(n => n.titulo.includes('peso'));
    const rutinasCompletadas = this.progresoSemanal.filter(p => p.completada === 1).length;
    if (!yaExistePeso && rutinasCompletadas >= 3) {
      this.notificaciones.push({
        icono: 'trending-up-outline',
        titulo: '¿Listo para aumentar el peso?',
        mensaje: 'Has estado cumpliendo tus rutinas. Considera aumentar el peso o la intensidad.'
      });
    }
  }

  getIconoDia(index: number): string {
    const diaMapping = [7, 1, 2, 3, 4, 5, 6]; // DOM, LUN, MAR, MIE, JUE, VIE, SAB
    const dia = diaMapping[index]; // Traduce índice visual a día en la base
    const completadasEseDia = this.progresoSemanal.filter(p => Number(p.dia) === dia && p.completada === 1);
    return completadasEseDia.length > 0 ? 'completo' : 'pendiente';
  }
   async cargarNombreDesdeStorage() {
    const nombre = await this.storage.get('nombreUsuario');
    if (nombre) {
      this.nombreUsuario = nombre;
    }
  }


  eliminarNotificacion(index: number) {
    this.notificaciones.splice(index, 1);
  }

  verRutina() {
    this.router.navigate(['/tabs/tab2']);
  }

  verComidas() {
    this.router.navigate(['/tabs/tab3']);
  }

  ngOnDestroy() {
    if (this.notificacionTimer) {
      clearInterval(this.notificacionTimer);
    }
  }

}
