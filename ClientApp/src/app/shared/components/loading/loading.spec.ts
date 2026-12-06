import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Loading } from './loading';

describe('Loading', () => {
  let component: Loading;
  let fixture: ComponentFixture<Loading>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Loading],
    }).compileComponents();

    fixture = TestBed.createComponent(Loading);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('message', 'Loading data...');
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should display the default loading message', () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.loading-text')?.textContent.trim()).toContain('Loading data...');
  });

  it('should display a custom loading message', () => {
    fixture.componentRef.setInput('message', 'Loading component...');

    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('.loading-text')?.textContent.trim()).toContain('Loading component...');
  });

  it('should not display loading when the message is not available', () => {
    fixture.componentRef.setInput('message', '');

    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('.loading-text')).toBeNull();
  });
});
