import { Component, OnInit } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { ActivatedRoute } from '@angular/router';
import { NavController } from '@ionic/angular';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-duracion',
  imports: [IonicModule, CommonModule],
  templateUrl: './duracion.component.html',
  styleUrls: ['./duracion.component.scss'],
  standalone: true
})
export class DuracionComponent implements OnInit {
  ejercicios = [
    {
      nombre: 'Sentadilla',
      imagen: 'assets/imgs/sentadilla.png',
      series: 4,
      repeticiones: 10,
      recomendacion: 'Mantén la espalda recta y baja a 90 grados',
      tipo: 'repeticiones'
    },
    {
      nombre: 'Trotar',
      imagen: 'assets/imgs/trotar.png',
      tiempo: 30,
      recomendacion: 'Mantén la espalda recta, brazos flexionados y respira de forma rítmica',
      tipo: 'tiempo'
    },
     {
      nombre: 'Sentadilla',
      imagen: 'assets/imgs/sentadilla.png',
      series: 4,
      repeticiones: 10,
      recomendacion: 'Mantén la espalda recta y baja a 90 grados',
      tipo: 'repeticiones'
    },
    {
      nombre: 'Trotar',
      imagen: 'assets/imgs/trotar.png',
      tiempo: 30,
      recomendacion: 'Mantén la espalda recta, brazos flexionados y respira de forma rítmica',
      tipo: 'tiempo'
    },
     {
      nombre: 'Sentadilla',
      imagen: 'assets/imgs/sentadilla.png',
      series: 4,
      repeticiones: 10,
      recomendacion: 'Mantén la espalda recta y baja a 90 grados',
      tipo: 'repeticiones'
    },
    {
      nombre: 'Trotar',
      imagen: 'assets/imgs/trotar.png',
      tiempo: 30,
      recomendacion: 'Mantén la espalda recta, brazos flexionados y respira de forma rítmica',
      tipo: 'tiempo'
    },
     {
      nombre: 'Sentadilla',
      imagen: 'assets/imgs/sentadilla.png',
      series: 4,
      repeticiones: 10,
      recomendacion: 'Mantén la espalda recta y baja a 90 grados',
      tipo: 'repeticiones'
    },
    {
      nombre: 'Trotar',
      imagen: 'assets/imgs/trotar.png',
      tiempo: 30,
      recomendacion: 'Mantén la espalda recta, brazos flexionados y respira de forma rítmica',
      tipo: 'tiempo'
    },
     {
      nombre: 'Sentadilla',
      imagen: 'assets/imgs/sentadilla.png',
      series: 4,
      repeticiones: 10,
      recomendacion: 'Mantén la espalda recta y baja a 90 grados',
      tipo: 'repeticiones'
    },
    {
      nombre: 'Trotar',
      imagen: 'assets/imgs/trotar.png',
      tiempo: 30,
      recomendacion: 'Mantén la espalda recta, brazos flexionados y respira de forma rítmica',
      tipo: 'tiempo'
    },
     {
      nombre: 'Sentadilla',
      imagen: 'assets/imgs/sentadilla.png',
      series: 4,
      repeticiones: 10,
      recomendacion: 'Mantén la espalda recta y baja a 90 grados',
      tipo: 'repeticiones'
    },
    {
      nombre: 'Trotar',
      imagen: 'assets/imgs/trotar.png',
      tiempo: 30,
      recomendacion: 'Mantén la espalda recta, brazos flexionados y respira de forma rítmica',
      tipo: 'tiempo'
    },
     {
      nombre: 'Sentadilla',
      imagen: 'assets/imgs/sentadilla.png',
      series: 4,
      repeticiones: 10,
      recomendacion: 'Mantén la espalda recta y baja a 90 grados',
      tipo: 'repeticiones'
    },
    {
      nombre: 'Trotar',
      imagen: 'assets/imgs/trotar.png',
      tiempo: 30,
      recomendacion: 'Mantén la espalda recta, brazos flexionados y respira de forma rítmica',
      tipo: 'tiempo'
    },
     {
      nombre: 'Sentadilla',
      imagen: 'assets/imgs/sentadilla.png',
      series: 4,
      repeticiones: 10,
      recomendacion: 'Mantén la espalda recta y baja a 90 grados',
      tipo: 'repeticiones'
    },
  ];

  indiceActual = 0;
  actual  =0;
  total = 0;
  ejercicioActual: any= null;
  progresoPorcentaje = 0;
  tiempoTotal = 0;
  tiempoRestante = 0;
  pausado = false;
  intervalo: any;
  ejercicio: string = '';
  mostrarVentanaFinal = false;
  mostrarPantallaReposo = false;
  siguienteEjercicio: any = null;
  tiempoDescanso = 10;              // Duración del descanso en segundos
tiempoDescansoRestante = 10;      // Lo que queda del descanso
intervaloDescanso: any = null;    // Referencia al setInterval del descanso



  constructor(private route: ActivatedRoute, private navCtrl: NavController) {}

  ngOnInit() {
    this.total = this.ejercicios.length;
    this.actual = 0;
    this.indiceActual = 0;
    this.ejercicioActual = this.ejercicios[this.indiceActual];
    this.progresoPorcentaje = 0;

    if (this.ejercicioActual.tipo === 'tiempo') {
      this.iniciarCronometro();
    }
  }

  volver() {
    this.navCtrl.back();
  }

marcarComoHecho() {
  this.detenerCronometro();

  if (this.indiceActual < this.ejercicios.length - 1) {
    this.actual++;
    this.siguienteEjercicio = this.ejercicios[this.indiceActual + 1];
    this.mostrarPantallaReposo = true;
    this.iniciarDescanso(); // ✅ solo se llama si NO es el último
  } else {
    this.actual++;
    this.progresoPorcentaje = 100;
    this.mostrarVentanaFinal = true;
    // 🚫 no iniciar descanso aquí
  }
}

continuarConSiguiente() {
  if (this.intervaloDescanso) {
    clearInterval(this.intervaloDescanso); // Solo el de descanso
    this.intervaloDescanso = null;
  }

  this.indiceActual++;
  this.ejercicioActual = this.ejercicios[this.indiceActual];
  this.progresoPorcentaje = (this.actual / this.total) * 100;
  this.mostrarPantallaReposo = false;

  if (this.ejercicioActual.tipo === 'tiempo') {
    this.iniciarCronometro(); // Este inicia el reloj del ejercicio
  }
}


cerrarVentanaFinal() {
  this.navCtrl.navigateRoot('/tabs/tab1');
}

 iniciarCronometro() {
  this.detenerCronometro(); // Siempre limpia antes de iniciar uno nuevo
  this.tiempoTotal = this.ejercicioActual?.tiempo ?? 0;
  this.tiempoRestante = this.tiempoTotal;
  this.pausado = false;

  this.intervalo = setInterval(() => {
    if (!this.pausado && this.tiempoRestante > 0) {
      this.tiempoRestante--;
    }
    if (this.tiempoRestante <= 0) {
      clearInterval(this.intervalo);
      this.intervalo = null;

      // ⚠ Solo llamar marcarComoHecho si NO es el último ejercicio
      if (this.indiceActual < this.ejercicios.length - 1) {
        this.marcarComoHecho();
      } else {
        // Último ejercicio: solo mostrar modal, sin avanzar automáticamente
        this.mostrarVentanaFinal = true;
        this.progresoPorcentaje = 100;
      }
    }
  }, 1000);
}

  detenerCronometro() {
    if (this.intervalo) {
      clearInterval(this.intervalo);
      this.intervalo = null;
    }
  }

  pausarCronometro() {
    this.pausado = !this.pausado;
  }
  
iniciarDescanso() {
  this.tiempoDescansoRestante = this.tiempoDescanso;
  this.pausado = false;

  this.intervaloDescanso = setInterval(() => {
    if (!this.pausado && this.tiempoDescansoRestante > 0) {
      this.tiempoDescansoRestante--;
    } else if (!this.pausado && this.tiempoDescansoRestante <= 0) {
      clearInterval(this.intervaloDescanso);
      this.intervaloDescanso = null;
      this.continuarConSiguiente();
    }
  }, 1000);
}

}