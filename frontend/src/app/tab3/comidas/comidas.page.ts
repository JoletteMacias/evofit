import { Component, OnInit } from '@angular/core';
import { AlertController } from '@ionic/angular';
import { RecetasService } from 'src/app/services/recetas.service';
import { Storage } from '@ionic/storage-angular';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-comidas',
  templateUrl: './comidas.page.html',
  styleUrls: ['./comidas.page.scss'],
  standalone: false
})
export class ComidasPage implements OnInit {
  dias = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  totalSemanas = 4;
  diasCompletados!: boolean[];

  diaSeleccionado = 0;
  recetasPorDia: any[] = [];

  botonCompletadoActivo = true;
  diaActual: number = 0;
  semanaActual = 1;
  modalAbierto = false;
  tipoComidaModal: 'desayuno' | 'comida' | 'cena' | null = null;
  comidaModal: any = null;

  constructor(
    private alertCtrl: AlertController,
    private recetasService: RecetasService,
    private storage: Storage,
    private route: ActivatedRoute
  ) {}

  async ngOnInit() {
    await this.storage.create();
    this.diasCompletados = new Array(this.dias.length * this.totalSemanas).fill(false);

    const params = this.route.snapshot.queryParams;
    const semanaSeleccionada = parseInt(params['semana'], 10) || 1;
    const semanaCompletada = await this.storage.get('semana_completada') || 0;

    this.semanaActual = semanaSeleccionada > semanaCompletada + 1
      ? semanaCompletada + 1
      : semanaSeleccionada;

    const id_member = await this.storage.get('id_member');
    if (!id_member) {
      console.error('❌ No se encontró id_member en el Storage');
      return;
    }

    const diasGuardados = await this.storage.get('diasCompletados');
    if (diasGuardados) {
      this.diasCompletados = diasGuardados;
    }

    const recetasGuardadas = await this.storage.get(`recetasPorDia_${id_member}`);
    if (recetasGuardadas) {
      this.recetasPorDia = recetasGuardadas;
    }

    const hoy = new Date();
    const diaSemana = hoy.getDay();
    const baseDia = (this.semanaActual - 1) * this.dias.length;
    this.diaActual = baseDia + (diaSemana === 0 ? 6 : diaSemana - 1);
    this.diaSeleccionado = this.diaActual;

    const comidasHoy = this.recetasPorDia[this.diaActual];

    if (
      comidasHoy?.desayuno?.check &&
      comidasHoy?.comida?.check &&
      comidasHoy?.cena?.check &&
      !this.diasCompletados[this.diaActual]
    ) {
      this.diasCompletados[this.diaActual] = true;
      await this.storage.set('diasCompletados', this.diasCompletados);
    }

    this.actualizarEstadoBoton();
    await this.cargarRecetasPersonalizadas(id_member);
  }

  async cargarRecetasPersonalizadas(id_member: number) {
    const recetasGuardadas = await this.storage.get(`recetasPorDia_${id_member}`);

    this.recetasService.obtenerRecetasPersonalizadas(`id_member=${id_member}`).subscribe({
      next: (data: any) => {
        console.log('✅ Recetas recibidas del backend:', data.recetas);
        const recetas = data.recetas || [];
        const dias = this.dias.length;
        const offset = (this.semanaActual - 1) * dias;
        const recetasPorDia = [];

        for (let i = 0; i < dias; i++) {
          const diaReceta = recetas[offset + i] || {};
          const desayuno = this.mapReceta(diaReceta.desayuno);
          const comida = this.mapReceta(diaReceta.comida);
          const cena = this.mapReceta(diaReceta.cena);

          if (recetasGuardadas && recetasGuardadas[offset + i]) {
            desayuno.check = recetasGuardadas[offset + i].desayuno?.check || false;
            comida.check = recetasGuardadas[offset + i].comida?.check || false;
            cena.check = recetasGuardadas[offset + i].cena?.check || false;
          }

          recetasPorDia.push({ desayuno, comida, cena });
        }

        this.recetasPorDia = recetasPorDia;
        this.storage.set(`recetasPorDia_${id_member}`, recetasPorDia);
        this.actualizarEstadoBoton();
      },
      error: (err) => {
        console.error('❌ Error al obtener recetas:', err);
      }
    });
  }

  mapReceta(apiReceta: any) {
    if (!apiReceta || typeof apiReceta !== 'object') {
      return this.recetaVacia();
    }

    return {
      id: apiReceta.id ?? 0,
      titulo: apiReceta.titulo || apiReceta.title || 'Sin título',
      check: false,
      kcal: apiReceta.kcal || 0,
      ingredientes: Array.isArray(apiReceta.ingredientes) ? apiReceta.ingredientes : [],
      instrucciones: Array.isArray(apiReceta.instrucciones) ? apiReceta.instrucciones : ['No disponible'],
      porciones: apiReceta.porciones ? [`${apiReceta.porciones} porciones`] : [],
      tiempo_preparacion: apiReceta.tiempo_preparacion || 0,
      icon: apiReceta.icon || ''
    };
  }

  recetaVacia() {
    return {
      id: 0,
      titulo: 'No disponible',
      check: false,
      kcal: 0,
      instrucciones: [],
      ingredientes: [],
      porciones: [],
      tiempo_preparacion: 0,
      icon: ''
    };
  }

  cambiarDia(i: number) {
    if (i !== this.diaActual) return;
    this.diaSeleccionado = i;
    this.actualizarEstadoBoton();
  }

  getColorDia(i: number): string {
    const recetas = this.recetasPorDia[i];
    if (this.diasCompletados?.[i]) return 'success';
    if (i === this.diaActual) return 'primary';
    if (i < this.diaActual && recetas && (
      recetas.desayuno?.check ||
      recetas.comida?.check ||
      recetas.cena?.check
    )) {
      return 'warning';
    }
    return i < this.diaActual ? 'light' : 'medium';
  }

  get comidas() {
    const comidasDia = this.recetasPorDia[this.diaSeleccionado];
    if (!comidasDia || this.diaSeleccionado !== this.diaActual) {
      return {
        desayuno: this.recetaVacia(),
        comida: this.recetaVacia(),
        cena: this.recetaVacia()
      };
    }
    return comidasDia;
  }

  abrirModal(tipo: 'desayuno' | 'comida' | 'cena') {
    this.tipoComidaModal = tipo;
    this.comidaModal = { ...this.comidas[tipo] };
    this.modalAbierto = true;
  }

  cerrarModal() {
    this.modalAbierto = false;
    this.tipoComidaModal = null;
    this.comidaModal = null;
  }

  actualizarEstadoBoton() {
    const comidasDia = this.recetasPorDia[this.diaSeleccionado];
    if (!comidasDia || !comidasDia.desayuno || !comidasDia.comida || !comidasDia.cena) {
      this.botonCompletadoActivo = false;
      return;
    }

    this.botonCompletadoActivo =
      this.diaSeleccionado === this.diaActual &&
      comidasDia.desayuno.check &&
      comidasDia.comida.check &&
      comidasDia.cena.check &&
      !this.diasCompletados[this.diaSeleccionado];
  }

  async confirmarEstado() {
    if (!this.tipoComidaModal) return;

    const comidaDia = this.recetasPorDia[this.diaSeleccionado][this.tipoComidaModal];
    if (comidaDia.check) return;

    const confirm = await this.alertCtrl.create({
      header: 'Confirmación',
      message: '¿Quieres marcar esta comida como realizada?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Sí',
          handler: () => this.toggleCheckComida()
        }
      ]
    });

    await confirm.present();
  }

  toggleCheckComida() {
    if (!this.tipoComidaModal) return;

    const comidaDia = this.recetasPorDia[this.diaSeleccionado][this.tipoComidaModal];
    if (comidaDia.check) return;

    comidaDia.check = true;
    this.comidaModal.check = true;

    this.storage.get('id_member').then(id_member => {
      if (id_member) {
        this.storage.set(`recetasPorDia_${id_member}`, this.recetasPorDia);
      }
    });

    this.actualizarEstadoBoton();
  }

  async verificarYActualizarSemanaCompletada() {
    const diasPorSemana = this.dias.length;
    const inicioSemana = (this.semanaActual - 1) * diasPorSemana;
    const finSemana = inicioSemana + diasPorSemana;

    const semanaCompleta = this.diasCompletados
      .slice(inicioSemana, finSemana)
      .every(dia => dia === true);

    if (semanaCompleta) {
      const semanaCompletadaGuardada = await this.storage.get('semana_completada') || 0;
      if (this.semanaActual > semanaCompletadaGuardada) {
        await this.storage.set('semana_completada', this.semanaActual);
      }
    }
  }

  async completarDia() {
    const comidasDia = this.recetasPorDia[this.diaSeleccionado];
    if (!comidasDia?.desayuno?.check || !comidasDia?.comida?.check || !comidasDia?.cena?.check) {
      const alert = await this.alertCtrl.create({
        header: 'Faltan comidas',
        message: 'Asegúrate de marcar como completadas el desayuno, comida y cena antes de continuar.',
        buttons: ['OK']
      });
      await alert.present();
      return;
    }

    const hoy = new Date().toDateString();
    const ultimaFecha = await this.storage.get('comidas_ultimo_dia_completado');

    if (ultimaFecha === hoy) {
      const alerta = await this.alertCtrl.create({
        header: 'Espera al día siguiente',
        message: 'Ya completaste las comidas de hoy. Solo puedes avanzar una vez por día real.',
        buttons: ['OK']
      });
      await alerta.present();
      return;
    }

    this.diasCompletados[this.diaSeleccionado] = true;
    this.diasCompletados = [...this.diasCompletados];
    this.actualizarEstadoBoton();

    const id_member = await this.storage.get('id_member');
    if (id_member) {
      await this.storage.set(`recetasPorDia_${id_member}`, this.recetasPorDia);
    }

    await this.storage.set('diasCompletados', this.diasCompletados);
    await this.storage.set('comidas_ultimo_dia_completado', hoy);

    await this.verificarYActualizarSemanaCompletada();

    const alerta = await this.alertCtrl.create({
      header: '¡Buen trabajo!',
      message: 'Has completado tus comidas del día. Vuelve mañana para continuar.',
      buttons: ['OK']
    });
    await alerta.present();
  }
}
