import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, it, expect } from 'vitest';
import { MetricCard } from './metric-card';
import { MetricCardProps } from '../../../core/models/props';

describe('MetricCard', () => {
  let component: MetricCard;
  let fixture: ComponentFixture<MetricCard>;

  const mockCard: MetricCardProps = {
    title: 'TOTAL CUSTOMERS',
    icon: 'fa-solid fa-users-line',
    value: 100,
    visualIcon: 'fa-solid fa-chart-column comparison-icon'
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MetricCard],
    }).compileComponents();

    fixture = TestBed.createComponent(MetricCard);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('card', mockCard);
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should receive the correct card input', () => {
    expect(component.card()).toEqual(mockCard);
  });

  it('should display the correct title', () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.card-title')?.textContent).toContain('TOTAL CUSTOMERS');
  });

  it('should display the correct value', () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.card-value')?.textContent.trim()).toBe('100');
  });

  it('should update the title when card input changes', () => {
    const updatedCard: MetricCardProps = {
      title: 'TOTAL SALES',
      icon: 'fa-solid fa-users-line',
      value: 5000,
      visualIcon: 'fa-solid fa-chart-column comparison-icon'
    };

    fixture.componentRef.setInput('card', updatedCard);
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.card-title')?.textContent?.trim())
      .toBe('TOTAL SALES');
    expect(element.querySelector('.card-value')?.textContent?.trim())
      .toBe('5000');
  });
});
