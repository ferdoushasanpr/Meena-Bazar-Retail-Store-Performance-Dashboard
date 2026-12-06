import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DialogBox } from './dialog-box';

describe('DialogBox', () => {
  let component: DialogBox;
  let fixture: ComponentFixture<DialogBox>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogBox],
    }).compileComponents();

    fixture = TestBed.createComponent(DialogBox);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('isOpen', true);

    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should create the component', () => {
    fixture.componentRef.setInput('title', 'Confirm Deletion');
    fixture.componentRef.setInput('itemName', 'Customer');
    fixture.componentRef.setInput('message', 'Are you sure you want to delete this customer? This action cannot be undone.');

    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should display the correct title', () => {
    fixture.componentRef.setInput('title', 'Confirm Deletion');

    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('h3')?.textContent.trim()).toContain('Confirm Deletion');
  });

  it('should display the correct item name', () => {
    fixture.componentRef.setInput('itemName', 'Product');

    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('.item-name')?.textContent.trim()).toContain('Product');
  });

  it('should display the correct message', () => {
    fixture.componentRef.setInput('message', 'Are you sure you want to delete this store? This action cannot be undone.');

    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('.delete-message')?.textContent.trim()).toContain('Are you sure you want to delete this store? This action cannot be undone.');
  });

  it('should not display item name when itemName is empty', () => {
    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('itemName', '');
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('.item-name')).toBeNull();
  });

  it('should not display the modal when isOpen is false', () => {
    fixture.componentRef.setInput('isOpen', false);

    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector(".modal-backdrop")).toBeNull();
  });

  it('should display the modal when isOpen is true', () => {
    fixture.componentRef.setInput('isOpen', true);
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('.modal-backdrop')).not.toBeNull();
  });

  it('should emit closeModal when close button is clicked', () => {
    const closeSpy = vi.spyOn(component.closeModal, 'emit');
    fixture.componentRef.setInput('isOpen', true);

    fixture.detectChanges();

    const closeButton: HTMLButtonElement = fixture.nativeElement.querySelector('.close-btn');
    closeButton.click();

    expect(closeSpy).toHaveBeenCalled();
  });

  it('should emit closeModal when Cancel button is clicked', () => {
    const closeSpy = vi.spyOn(component.closeModal, 'emit');
    fixture.componentRef.setInput('isOpen', true);

    fixture.detectChanges();

    const closeButton: HTMLButtonElement = fixture.nativeElement.querySelector('.btn-ghost');
    closeButton.click();

    expect(closeSpy).toHaveBeenCalled();
  });

  it('should emit closeModal when backdrop is clicked', () => {
    const closeSpy = vi.spyOn(component.closeModal, 'emit');

    fixture.componentRef.setInput('isOpen', true);
    fixture.detectChanges();

    const backdrop: HTMLElement = fixture.nativeElement.querySelector('.modal-backdrop');
    backdrop.click();

    expect(closeSpy).toHaveBeenCalled();
  });

  it('should emit confirmDelete when Confirm Delete button is clicked', () => {
    const confirmSpy = vi.spyOn(component.confirmDelete, 'emit');

    fixture.componentRef.setInput('isOpen', true);
    fixture.detectChanges();

    const confirmButton: HTMLButtonElement = fixture.nativeElement.querySelector('.btn-danger');
    confirmButton.click();

    expect(confirmSpy).toHaveBeenCalled();
  });
});
