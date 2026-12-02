import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('zeigt die Mitarbeiter aus dem Employee-Service', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    TestBed.inject(HttpTestingController)
      .expectOne('http://localhost:8089/employees')
      .flush([
        { id: 1, lastName: 'Muster', firstName: 'Max', street: 'Hauptstraße 1', postcode: '28195', city: 'Bremen', phone: '0421 1234' },
      ]);
    await fixture.whenStable();

    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Muster');
    expect(text).toContain('28195 Bremen');
  });

  it('erklärt, wenn der Employee-Service das Token ablehnt', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    TestBed.inject(HttpTestingController)
      .expectOne('http://localhost:8089/employees')
      .flush(null, { status: 401, statusText: 'Unauthorized' });
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).querySelector('[role="alert"]')?.textContent).toContain('401');
  });
});
