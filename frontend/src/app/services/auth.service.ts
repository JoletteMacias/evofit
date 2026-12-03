import { environment } from 'src/environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private API = `${environment.apiUrl}/api/usuarios`;

  constructor(private http: HttpClient) {}

  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.API}/login`, { email, password }).pipe(
      timeout(10000),
      catchError(this.handleError)
    );
  }

  registro(name: string, email: string, password: string): Observable<any> {
    return this.http.post(`${this.API}/registro`, { name, email, password }).pipe(
      timeout(10000),
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'Error desconocido';
    
    if (error.error instanceof ErrorEvent) {
      // Error del lado del cliente
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Error del lado del servidor
      switch (error.status) {
        case 401:
          errorMessage = 'Credenciales incorrectas';
          break;
        case 404:
          errorMessage = 'Servicio no encontrado';
          break;
        case 500:
          errorMessage = 'Error interno del servidor';
          break;
        case 0:
          errorMessage = 'Error de conexión - servidor no disponible';
          break;
        default:
          errorMessage = `Error del servidor: ${error.status}`;
      }
    }
    
    console.error('Error en AuthService:', errorMessage);
    return throwError(() => error);
  }
  obtenerUsuarioPorId(id: string): Observable<any> {
    return this.http.get(`${this.API}/perfil/${id}`).pipe(
      timeout(10000),
      catchError(this.handleError)
    );
  }
}