import { environment } from 'src/environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap, retry, switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class RutinaService {
  private apiUrl = `${environment.apiUrl}/api/rutinas`;

  constructor(private http: HttpClient) {
    console.log('🔗 RutinaService inicializado con URL:', this.apiUrl);
  }

  generarRutina(data: {
    id_member: number;
    frecuencia_entreno?: number | string;
    duracion_entreno?: number | string;
    tipo_ejercicio?: number | string; 
    alergia?: string;
    id_grupo: number;
    id_genero: number;
  }): Observable<any> {
    console.log('🚀 Generando rutina con datos:', data);

    if (!data.id_member || !data.id_grupo || !data.id_genero) {
      const error = 'Faltan datos requeridos: id_member, id_grupo, id_genero';
      console.error('❌', error);
      return throwError(error);
    }

    return this.obtenerPreferencias(data.id_member).pipe(
      switchMap(preferencias => {
        console.log('📝 Preferencias obtenidas:', preferencias);

        const payload = {
          id_member: Number(data.id_member),
          frecuencia_entreno: this.parseFrecuencia(data.frecuencia_entreno ?? preferencias.frecuencia_entreno),
          duracion_entreno: this.parseDuracion(data.duracion_entreno ?? preferencias.duracion_entreno),
          tipo_ejercicio: this.parseTipoEjercicio(
            data.tipo_ejercicio !== undefined
              ? data.tipo_ejercicio
              : preferencias.tipo_ejercicio
          ),
          alergia: data.alergia !== undefined ? data.alergia : preferencias.alergia,
          id_grupo: Number(data.id_grupo),
          id_genero: Number(data.id_genero)
        };

        console.log('📤 Payload final:', payload);

        return this.http.post(`${this.apiUrl}/generar-rutina`, payload);
      }),
      tap(response => console.log('✅ Rutina generada exitosamente:', response)),
      retry(1),
      catchError(this.handleError)
    );
  }

  obtenerRutinaActual(id_member: number, id_grupo: number): Observable<any> {
    const params = new HttpParams()
      .set('id_member', id_member.toString())
      .set('id_grupo', id_grupo.toString());

    console.log('📡 Obteniendo rutina actual para:', { id_member, id_grupo });

    return this.http.get<any>(`${this.apiUrl}/actual`, { params }).pipe(
      tap(response => console.log('📋 Rutina actual recibida:', response)),
      catchError(this.handleError)
    );
  }

  obtenerPreferencias(id_member: number): Observable<any> {
    console.log('📡 Obteniendo preferencias para usuario:', id_member);

    return this.http.get<any>(`${this.apiUrl}/preferencias/${id_member}`).pipe(
      tap(response => console.log('📝 Preferencias recibidas:', response)),
      catchError(this.handleError)
    );
  }

  testConnection(): Observable<any> {
    console.log('🧪 Probando conexión con servidor...');
    return this.http.get(`${this.apiUrl}/test`).pipe(
      tap(response => console.log('✅ Conexión exitosa:', response)),
      catchError(this.handleError)
    );
  }

  obtenerGruposMusculares(): Observable<any> {
    return this.http.get(`${this.apiUrl}/debug/grupos`).pipe(
      catchError(this.handleError)
    );
  }

  obtenerTiposEjercicio(): Observable<any> {
    return this.http.get(`${this.apiUrl}/debug/tipos`).pipe(
      catchError(this.handleError)
    );
  }

  obtenerEjerciciosDisponibles(filtros: {
    id_grupo?: number;
    id_genero?: number;
    tipo_ejercicio?: number;
  } = {}): Observable<any> {
    let params = new HttpParams();

    if (filtros.id_grupo) params = params.set('id_grupo', filtros.id_grupo.toString());
    if (filtros.id_genero) params = params.set('id_genero', filtros.id_genero.toString());
    if (filtros.tipo_ejercicio) params = params.set('tipo_ejercicio', filtros.tipo_ejercicio.toString());

    return this.http.get(`${this.apiUrl}/debug/ejercicios`, { params }).pipe(
      catchError(this.handleError)
    );
  }

  async diagnosticarProblemas(id_member: number = 1, id_grupo: number = 5): Promise<void> {
    console.log('🔍 === INICIANDO DIAGNÓSTICO COMPLETO ===');

    try {
      console.log('\n1️⃣ Probando conexión básica...');
      try {
        const test = await this.testConnection().toPromise();
        console.log('✅ Servidor responde correctamente');
      } catch (error) {
        console.error('❌ Error de conexión básica:', error);
        return;
      }

      console.log('\n2️⃣ Verificando datos en la base de datos...');
      try {
        const grupos = await this.obtenerGruposMusculares().toPromise();
        const tipos = await this.obtenerTiposEjercicio().toPromise();

        console.log(`📊 Grupos musculares: ${grupos?.grupos?.length || 0}`);
        console.log(`📊 Tipos de ejercicio: ${tipos?.tipos?.length || 0}`);

        if (grupos?.grupos?.length > 0) {
          console.log('📋 Primeros grupos:', grupos.grupos.slice(0, 3).map((g: any) => `${g.id_grupo}: ${g.nombre}`));
        }

        if (tipos?.tipos?.length > 0) {
          console.log('📋 Primeros tipos:', tipos.tipos.slice(0, 3).map((t: any) => `${t.id_tipo_ejercicio}: ${t.nombre}`));
        }
      } catch (error) {
        console.error('❌ Error obteniendo datos base:', error);
      }

      console.log('\n3️⃣ Verificando ejercicios disponibles...');
      try {
        const ejercicios = await this.obtenerEjerciciosDisponibles({
          id_grupo: id_grupo,
          id_genero: 1,
          tipo_ejercicio: 2
        }).toPromise();

        console.log(`📊 Ejercicios encontrados: ${ejercicios?.total || 0}`);
        if (ejercicios?.ejercicios?.length > 0) {
          console.log('📋 Ejemplo ejercicio:', ejercicios.ejercicios[0]);
        }
      } catch (error) {
        console.error('❌ Error obteniendo ejercicios:', error);
      }

      console.log('\n4️⃣ Probando generación de rutina con preferencias...');
      try {
        const resultado = await this.generarRutina({
          id_member: id_member,
          id_grupo: id_grupo,
          id_genero: 1
        }).toPromise();
        console.log('✅ ¡Rutina generada exitosamente!:', resultado);
      } catch (error) {
        console.error('❌ Error generando rutina de prueba:', error);
      }

      console.log('\n🏁 === DIAGNÓSTICO COMPLETADO ===');
    } catch (error) {
      console.error('❌ Error general en diagnóstico:', error);
    }
  }

  private parseFrecuencia(valor: string | number | undefined): number {
    if (!valor) return 3;
    if (typeof valor === 'number') return valor;
    if (typeof valor === 'string') {
      const partes = valor.split('-');
      if (partes.length === 2) {
        const [min, max] = partes.map(Number);
        if (!isNaN(min) && !isNaN(max)) return Math.round((min + max) / 2);
      }
      const num = Number(valor);
      return isNaN(num) ? 3 : num;
    }
    return 3;
  }

  private parseDuracion(valor: string | number | undefined): number {
    if (!valor) return 45;
    if (typeof valor === 'number') return valor;

    const texto = valor.toString().trim().toLowerCase();

    const mapa: { [key: string]: number } = {
      '30': 30, '30min': 30, '30 minutos': 30,
      '45': 45, '45min': 45, '45 minutos': 45,
      '60': 60, '1h': 60, '1 hora': 60,
      '90': 90, '1.5h': 90, '1.5 horas': 90,
      '120': 120, '2h': 120, '2 horas': 120
    };

    return mapa[texto] ?? (Number(texto) || 45);
  }

  private parseTipoEjercicio(valor: number | string | undefined): number {
  if (!valor) return 2;

  // Si ya es número válido (1 a 4), lo devolvemos directamente
  const num = Number(valor);
  if (!isNaN(num) && num >= 1 && num <= 4) {
    return num;
  }

  // Si es texto, mapeamos
  const clave = valor.toString().trim().toLowerCase();
  const mapa: { [key: string]: number } = {
    'cardio': 1,
    'pesas': 2,
    'mixto': 3,
    'funcional': 4
  };

  return mapa[clave] ?? 2;
}


  private handleError = (error: HttpErrorResponse) => {
    console.error('❌ === ERROR HTTP DETALLADO ===');
    console.error('🔍 Error completo:', error);
    console.error('🔍 Status:', error.status);
    console.error('🔍 StatusText:', error.statusText);
    console.error('🔍 URL:', error.url);
    console.error('🔍 Headers:', error.headers);
    console.error('🔍 Error body:', error.error);

    let userFriendlyMessage = 'Error desconocido';
    let technicalDetails = '';

    if (error.error instanceof ErrorEvent) {
      userFriendlyMessage = 'Error de conexión con el servidor';
      technicalDetails = error.error.message;
      console.error('🌐 Error de red/cliente:', error.error.message);
    } else {
      switch (error.status) {
        case 0:
          userFriendlyMessage = 'No se puede conectar al servidor. Verifica que esté corriendo y CORS configurado.';
          technicalDetails = 'Connection refused or CORS error';
          break;
        case 400:
          userFriendlyMessage = error.error?.mensaje || 'Datos de la petición inválidos';
          technicalDetails = JSON.stringify(error.error);
          break;
        case 404:
          userFriendlyMessage = 'Endpoint no encontrado en el servidor';
          technicalDetails = `URL: ${error.url}`;
          break;
        case 500:
          userFriendlyMessage = 'Error interno del servidor';
          technicalDetails = error.error?.error || 'Internal server error';
          break;
        default:
          userFriendlyMessage = `Error del servidor (${error.status})`;
          technicalDetails = error.error?.mensaje || error.statusText;
      }
    }

    console.error('💬 Mensaje para usuario:', userFriendlyMessage);
    console.error('🔧 Detalles técnicos:', technicalDetails);
    console.error('===========================================');

    return throwError({
      message: userFriendlyMessage,
      technicalDetails: technicalDetails,
      originalError: error,
      status: error.status,
      timestamp: new Date().toISOString()
    });
  };
}
