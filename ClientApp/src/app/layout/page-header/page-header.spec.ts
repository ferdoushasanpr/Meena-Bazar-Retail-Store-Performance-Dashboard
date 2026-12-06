import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PageHeader } from './page-header';
import { ToastService } from '../../pages/services/toast-service';
import { UserService } from '../../pages/services/user-service';
import { signal } from '@angular/core';

describe('PageHeader', () => {
  let component: PageHeader;
  let fixture: ComponentFixture<PageHeader>;

  const mockUserService = {
    userData: signal<any>({
      user_last_active_at: ""
    })
  }

  const mockToastService = {
    showSuccess: vi.fn()
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PageHeader],
      providers: [
        {
          provide: UserService,
          useValue: mockUserService
        },
        {
          provide: ToastService,
          useValue: mockToastService
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PageHeader);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('title', "Hello World");
    fixture.componentRef.setInput('subtitle', "It's a hello world page.");
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should display the title', () => {
    const elements: HTMLElement = fixture.nativeElement;
    expect(elements.querySelector('h1')?.textContent.trim()).toContain("Hello World");
  });

  it('should display the subtitle', () => {
    const elements: HTMLElement = fixture.nativeElement;
    expect(elements.querySelector('.subtitle')?.textContent.trim()).toContain("It's a hello world page.");
  });

  it("should display user's last active time", () => {
    mockUserService.userData.set({
      user_last_active_at: '2026-11-30 09:23:06.493'
    });
    fixture.detectChanges();

    const elements: HTMLElement = fixture.nativeElement;
    expect(elements.querySelector('.updated-text strong')?.textContent.trim()).toContain('30 Nov 2026, 09:23 AM');
  });

  it('should not display export report button when isReport is false', () => {
    fixture.componentRef.setInput('isReport', false);
    fixture.detectChanges();

    const exportReportButton: HTMLButtonElement = fixture.nativeElement.querySelector('.btn-outline');
    expect(exportReportButton).toBeNull();
  });

  it('should emit exportReport when export report button is clicked', () => {
    const exportReportSpy = vi.spyOn(component.exportReport, 'emit');

    fixture.componentRef.setInput('isReport', true);
    fixture.detectChanges();

    const exportReportButton: HTMLButtonElement = fixture.nativeElement.querySelector('.btn-outline');
    exportReportButton.click();

    expect(exportReportSpy).toHaveBeenCalled();
    expect(mockToastService.showSuccess).toHaveBeenCalled();
  });

  it('should emit refreshPage when refresh button is clicked', () => {
    const refreshPageSpy = vi.spyOn(component.refreshPage, 'emit');

    const refreshbutton: HTMLButtonElement = fixture.nativeElement.querySelector('.icon-btn');
    refreshbutton.click();

    expect(refreshPageSpy).toHaveBeenCalled();
  });
});
