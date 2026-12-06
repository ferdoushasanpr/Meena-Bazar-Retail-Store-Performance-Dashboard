import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';
import { signal } from '@angular/core';
import { AuthService } from './auth/services/auth-service';
import { provideRouter } from '@angular/router';

describe('App', () => {
  let component: App;
  let fixture: ComponentFixture<App>;
  const authData = signal<any>(null);

  beforeEach(async () => {
    authData.set(null);

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            authData
          }
        }]
    })
      .compileComponents();

    fixture = TestBed.createComponent(App);
    component = fixture.componentInstance;
  });

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });

  it('should display sidebar and topbar when user is authenticated', () => {
    authData.set({
      token: 'test-token'
    });

    fixture.detectChanges();
    const sidebar: HTMLElement = fixture.nativeElement.querySelector('app-sidebar');
    const topbar: HTMLElement = fixture.nativeElement.querySelector('app-topbar');

    expect(sidebar).toBeTruthy();
    expect(topbar).toBeTruthy();
  });

  it('should hide sidebar and topbar when user is not authenticated', () => {
    authData.set(null);

    fixture.detectChanges();
    const sidebar: HTMLElement = fixture.nativeElement.querySelector('app-sidebar');
    const topbar: HTMLElement = fixture.nativeElement.querySelector('app-topbar');
    const routerOutlet: HTMLElement = fixture.nativeElement.querySelector('router-outlet');

    expect(sidebar).toBeFalsy();
    expect(topbar).toBeFalsy();
    expect(routerOutlet).toBeTruthy();
  });
});
