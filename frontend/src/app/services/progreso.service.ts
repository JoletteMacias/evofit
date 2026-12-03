import { environment } from 'src/environments/environment';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ProgresoService {
  private apiUrl = `${environment.apiUrl}/api/progreso`;

  constructor(private http: HttpClient) {}

  // Envia id_member, id_rutina, y ahora también id_grupo
  marcarCompletada(data: { id_member: number; id_rutina: number; id_grupo: number }) {
    return this.http.post(`${this.apiUrl}/marcar-completada`, data);
  }

  //  Ahora requiere también el grupo muscular
  obtenerProgresoHoy(id_member: number, id_grupo: number) {
    return this.http.get(`${this.apiUrl}/hoy/${id_member}/${id_grupo}`);
  }
}
