import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { DEV_TOKEN } from '../dev-token';
import type { Employee } from '../models/employee';

const EMPLOYEE_API = 'http://localhost:8089/employees';

/** Holt die Mitarbeiter vom Employee-Service und hält sie für die Ansichten bereit. */
@Service()
export class EmployeeService {
  private readonly http = inject(HttpClient);

  private readonly writableEmployees = signal<readonly Employee[]>([]);
  private readonly writableError = signal<string | null>(null);

  readonly employees = this.writableEmployees.asReadonly();
  readonly error = this.writableError.asReadonly();

  load(): void {
    this.writableError.set(null);
    // Der Aufruf ist ein Observable: Es passiert erst etwas, wenn jemand mit subscribe zuhört.
    this.http.get<Employee[]>(EMPLOYEE_API, { headers: this.devHeaders() }).subscribe({
      next: (employees) => this.writableEmployees.set(employees),
      error: (error: HttpErrorResponse) => this.writableError.set(this.describe(error)),
    });
  }

  // Übergangslösung für das Beispiel: das Token aus dev-token.ts von Hand mitschicken.
  private devHeaders(): HttpHeaders {
    return DEV_TOKEN ? new HttpHeaders({ Authorization: `Bearer ${DEV_TOKEN}` }) : new HttpHeaders();
  }

  private describe(error: HttpErrorResponse): string {
    if (error.status === 0) {
      return 'Der Employee-Service ist nicht erreichbar. Läuft "docker compose up -d"?';
    }
    if (error.status === 401) {
      return 'Der Employee-Service lehnt die Anfrage ab (401): Das Token fehlt oder ist abgelaufen.';
    }
    return `Der Employee-Service antwortet mit Fehler ${error.status}.`;
  }
}
