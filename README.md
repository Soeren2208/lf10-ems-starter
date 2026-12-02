# Starter: Employee-Management-Frontend (LF10)

Ausgangspunkt für euer Projekt. Er bringt mit:

- eine **lokale Umgebung** mit dem Employee-Service, seiner Datenbank und dem Anmeldeserver Authentik (Docker),
- ein **Angular-22-Projekt** mit einem kleinen Beispiel: eine Liste der Mitarbeiter,
- ein **Schaubild** zum Anmeldeablauf ([docs/oauth2-ablauf.svg](docs/oauth2-ablauf.svg)).

Das Beispiel soll nur zeigen, wie die Teile zusammenspielen, und prüfen, dass bei euch alles läuft. Eure Anwendung baut ihr selbst darauf auf.

## Voraussetzungen

- Docker (Docker Desktop oder gleichwertig)
- Node.js `^22.22.3`, `^24.15.0` oder `>=26`
- VS Code mit der Erweiterung „REST Client“ (für [GetBearerToken.http](GetBearerToken.http))

Die Versionen aller Pakete stehen in `package.json` fest (ohne `^`), damit bei allen dasselbe installiert wird.

## Starten

1. Falls noch die Umgebung aus dem Lernfeld 8 läuft, diese zuerst beenden (`docker compose down` in deren Ordner). Beide benutzen dieselben Container-Namen und Ports.
2. Umgebung starten, im Ordner dieses Starters:

   ```powershell
   docker compose up -d
   ```

   Beim ersten Mal lädt Docker die Images herunter. Danach braucht Authentik etwa ein bis zwei Minuten, bis es bereit ist.

3. Abhängigkeiten installieren und die Anwendung starten:

   ```powershell
   npm install
   npm start
   ```

4. [http://localhost:4200](http://localhost:4200) öffnen. Die Liste zeigt zunächst eine Fehlermeldung, weil der Employee-Service ohne Token jede Anfrage ablehnt (401). Das ist gewollt.

Beenden: `docker compose down`. Mit `docker compose down -v` werden zusätzlich alle Daten gelöscht.

## Diese Dienste laufen

| Dienst | Adresse | Hinweis |
|---|---|---|
| Angular-Anwendung | `http://localhost:4200` | Der Port ist fest, siehe unten |
| Employee-Service | `http://localhost:8089` | Verlangt bei jeder Anfrage ein Token |
| Swagger-Dokumentation des Employee-Service | `http://localhost:8089/swagger` | Zeigt alle Endpunkte und lässt sie ausprobieren |
| Authentik | `http://localhost:9000` | Anmeldeserver. Verwaltung mit `a@b.com` / `secret` |
| Datenbank des Employee-Service | `localhost:5432` | Benutzer `employee`, Passwort `secret`, Datenbank `employee_db` |

In der Swagger-Oberfläche trägst du über **Authorize** ein Token ein (den Wert von `access_token`, siehe unten), erst dann antwortet der Employee-Service auf „Try it out“.

Beim ersten Start richtet Authentik sich selbst ein (`authentik_blueprints/zzz_employee_setup.yaml`): ein Benutzer, ein Provider für eure Anwendung und eine Anwendung dazu.

**Testbenutzer:** `john` mit dem Passwort `teachme123`.

## Das Beispiel ausprobieren

1. In VS Code [GetBearerToken.http](GetBearerToken.http) öffnen und den Request senden.
2. Aus der Antwort den Wert von `access_token` kopieren.
3. In [src/app/dev-token.ts](src/app/dev-token.ts) zwischen die Anführungszeichen einfügen und speichern.
4. Die Seite lädt neu, die Mitarbeiter erscheinen.

Das Token läuft nach 50 Minuten ab. Dann holt ihr ein neues. Für eure fertige Anwendung ist das nur eine Übergangslösung: Dort meldet sich der Benutzer bei Authentik an.

## Aufbau des Beispiels

```
src/app/
  models/employee.ts                      Datenform eines Mitarbeiters
  services/employee.service.ts            holt die Mitarbeiter (HttpClient, Observable) und hält sie als Signal bereit
  components/employee-list/               zeigt die Liste an
  dev-token.ts                            das von Hand eingetragene Token (nur zum Ausprobieren)
```

## Die Anmeldung ist eure Aufgabe

Der Employee-Service akzeptiert nur Anfragen mit einem gültigen Token von Authentik. Euer Frontend muss deshalb den Benutzer anmelden und das Token bei jeder Anfrage mitschicken. Das Schaubild zeigt den Ablauf und welche Teile ihr selbst baut:

![Anmeldeablauf mit OAuth2](docs/oauth2-ablauf.svg)

Authentik ist für diesen Ablauf bereits eingerichtet:

| Angabe | Wert |
|---|---|
| Aussteller (Issuer) | `http://localhost:9000/application/o/employee_api/` |
| Client-ID | `employee_api_client` |
| Art des Clients | öffentlich, es gibt kein Client-Secret. Der Schutz läuft über PKCE |
| Scopes | `openid`, `profile`, `email`, `offline_access` |
| Erlaubte Weiterleitungsadressen | `http://localhost:4200` und `http://localhost:4200/callback` |

Authentik leitet nach der Anmeldung **nur** zu den erlaubten Adressen zurück. Eure Anwendung muss deshalb auf Port 4200 laufen und die Rückkehr unter einer dieser beiden Adressen entgegennehmen. Andere Adressen lehnt Authentik ab.

Zwei Stichworte für die Recherche:

- Die Anmeldung nach OAuth2 und OpenID Connect ist aufwendig, aber nicht neu. Es gibt Bibliotheken für Angular, die den Ablauf übernehmen.
- Das Token an jede Anfrage zu hängen, soll nicht in jedem Aufruf einzeln stehen. Angular kennt dafür den **HTTP-Interceptor**.

## Quelle

Dieser Starter beruht auf dem Starter von Bernd Heidemann ([lf10Starter2025_authentik_angular](https://github.com/berndheidemann/lf10Starter2025_authentik_angular)) und ist auf Angular 22 mit Signals aktualisiert. Der Employee-Service stammt von ihm.
