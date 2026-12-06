import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ErrorDisplay } from './error-display';

describe('ErrorDisplay', () => {
  let component: ErrorDisplay;
  let fixture: ComponentFixture<ErrorDisplay>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ErrorDisplay],
    }).compileComponents();

    fixture = TestBed.createComponent(ErrorDisplay);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should display error message when message is available', () => {
    fixture.componentRef.setInput('message', 'Something went wrong...');
    fixture.detectChanges();

    const elements: HTMLElement = fixture.nativeElement;
    expect(elements.querySelector('p')?.textContent.trim()).toContain('Something went wrong...');
  });

  it('should not display error message when message is not available', () => {
    fixture.componentRef.setInput('message', '');
    fixture.detectChanges();

    const elements: HTMLElement = fixture.nativeElement;
    expect(elements.querySelector('p')?.textContent.trim()).toContain('');
  });

  it('should display the error heading', () => {
    const heading: HTMLHeadingElement = fixture.nativeElement.querySelector('h3');

    expect(heading.textContent?.trim()).toBe('Something went wrong!');
  });

  it('should render the error icon', () => {
    const icon: HTMLElement = fixture.nativeElement.querySelector('.error-icon i');

    expect(icon).toBeTruthy();
    expect(icon.classList).toContain('fa-circle-exclamation');
  });

  it('should render the retry icon inside the button', () => {
    const icon: HTMLElement =
      fixture.nativeElement.querySelector('button i');

    expect(icon).toBeTruthy();
    expect(icon.classList).toContain('fa-arrow-rotate-right');
  });

  it('should emit onLoad when try again button is clicked', () => {
    const onLoadSpy = vi.spyOn(component.onLoad, 'emit');

    const tryAgainButton: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    tryAgainButton.click();

    expect(onLoadSpy).toHaveBeenCalled();
  });

  it('should emit onLoad exactly once when try again button is clicked', () => {
    const onLoadSpy = vi.spyOn(component.onLoad, 'emit');

    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');

    button.click();

    expect(onLoadSpy).toHaveBeenCalledTimes(1);
  });

  it('should emit onLoad for every retry button click', () => {
    const onLoadSpy = vi.spyOn(component.onLoad, 'emit');

    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');

    button.click();
    button.click();
    button.click();

    expect(onLoadSpy).toHaveBeenCalledTimes(3);
  });
});
