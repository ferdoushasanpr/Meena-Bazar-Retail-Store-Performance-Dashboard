import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NotFound } from './not-found';
import { provideRouter } from '@angular/router';

describe('NotFound', () => {
  let component: NotFound;
  let fixture: ComponentFixture<NotFound>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotFound],
      providers: [provideRouter([]),]
    }).compileComponents();

    fixture = TestBed.createComponent(NotFound);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should display the correct error code', () => {
    const elements: HTMLElement = fixture.nativeElement;

    expect(elements.querySelector('.error-code')?.textContent?.trim())
      .toBe('404');
  });

  it('should display the correct error title', () => {
    const elements: HTMLElement = fixture.nativeElement;

    expect(elements.querySelector('.error-title')?.textContent?.trim())
      .toBe('Page Not Found');
  });

  it('should display the correct error message', () => {
    const elements: HTMLElement = fixture.nativeElement;

    expect(elements.querySelector('.error-message')?.textContent?.trim())
      .toBe(
        "The page you are looking for doesn't exist, has been moved, or is temporarily unavailable."
      );
  });

  it('should render the go back button', () => {
    const elements: HTMLElement = fixture.nativeElement;

    const button = elements.querySelector('.btn-ghost');

    expect(button).toBeTruthy();
    expect(button?.textContent?.trim()).toContain('Go Back');
  });

  it('should render the navigate button', () => {
    const elements: HTMLElement = fixture.nativeElement;

    expect(elements.querySelector('.btn-primary')).toBeTruthy();
    expect(elements.querySelector('.btn-primary')?.textContent.trim()).toContain('Return to Dashboard');
  });

  it('should render the return to dashboard link', () => {
    const elements: HTMLElement = fixture.nativeElement;

    expect(elements.querySelector('.btn-primary')).toBeTruthy();
    expect(elements.querySelector('.btn-primary')?.textContent.trim()).toContain('Return to Dashboard');
    expect(elements.querySelector('.btn-primary')?.getAttribute('href')).toBe('/');
  });
});
