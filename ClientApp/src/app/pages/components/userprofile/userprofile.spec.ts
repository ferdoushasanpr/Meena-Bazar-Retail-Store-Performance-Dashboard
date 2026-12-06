import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Userprofile } from './userprofile';
import { UserData } from '../../../core/models/user';

describe('Userprofile', () => {
  let component: Userprofile;
  let fixture: ComponentFixture<Userprofile>;

  const mockUserData: UserData = {
    user_name: 'John Doe',
    user_email: 'john@example.com',
    user_role: 'Admin',
    user_signup: '2025-01-15',
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Userprofile],
    }).compileComponents();

    fixture = TestBed.createComponent(Userprofile);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should display the modal', () => {
    fixture.componentRef.setInput('isOpen', true);
    fixture.detectChanges();

    const elements: HTMLElement = fixture.nativeElement;
    expect(elements.querySelector('.modal-backdrop')).not.toBeNull();
  });

  it('should not display the modal', () => {
    fixture.componentRef.setInput('isOpen', false);
    fixture.detectChanges();

    const elements: HTMLElement = fixture.nativeElement;
    expect(elements.querySelector('.modal-backdrop')).toBeNull();
  });

  it('should display default values when user info is not available', () => {
    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('user', null);
    fixture.detectChanges();

    const elements: HTMLElement = fixture.nativeElement;
    expect(elements.querySelector('.profile-name')?.textContent).toContain('Unknown User');
    expect(elements.querySelector('.role-badge')?.textContent).toContain('User');

    const labels: NodeListOf<HTMLElement> = elements.querySelectorAll('.detail-value');
    expect(labels[0].textContent.trim()).toContain('-');
    expect(labels[1].textContent.trim()).toContain('-');
    expect(labels[2].textContent.trim()).toContain('-');
    expect(labels[3].textContent.trim()).toContain('-');
  });

  it('should display the correct user info', () => {
    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('user', mockUserData);
    fixture.detectChanges();

    const elements: HTMLElement = fixture.nativeElement;
    expect(elements.querySelector('.profile-name')?.textContent).toContain('John Doe');
    expect(elements.querySelector('.role-badge')?.textContent).toContain('Admin');

    const labels: NodeListOf<HTMLElement> = elements.querySelectorAll('.detail-value');
    expect(labels[0].textContent.trim()).toContain('John Doe');
    expect(labels[1].textContent.trim()).toContain('john@example.com');
    expect(labels[2].textContent.trim()).toContain('Admin');
    expect(labels[3].textContent.trim()).toContain('Jan 15, 2025');
  });

  it('should display user initials', () => {
    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('user', mockUserData);
    fixture.detectChanges();

    const elements: HTMLElement = fixture.nativeElement;
    expect(elements.querySelector('.avatar-circle')?.textContent.trim()).toContain('JD');
    expect(elements.querySelector('.avatar-circle')?.textContent.trim()).toContain(component.initials());
  });

  it('should display initials for a single name', () => {
    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('user', {
      user_name: 'John',
    } as UserData);

    fixture.detectChanges();

    const elements: HTMLElement = fixture.nativeElement;
    expect(elements.querySelector('.avatar-circle')?.textContent).toContain('J');
  });

  it('should display default initials when name is empty', () => {
    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('user', null);

    fixture.detectChanges();

    const elements: HTMLElement = fixture.nativeElement;
    expect(elements.querySelector('.avatar-circle')?.textContent).toContain('U');
  });

  it('should emit closeModal when modal-backdrop is clicked', () => {
    const closeSpy = vi.spyOn(component.closeModal, 'emit');
    fixture.componentRef.setInput('isOpen', true);
    fixture.detectChanges();

    const closeButton: HTMLElement = fixture.nativeElement.querySelector('.modal-backdrop');
    closeButton.click();

    expect(closeSpy).toHaveBeenCalled();
  });

  it('should emit closeModal when the top close button is clicked', () => {
    const closeSpy = vi.spyOn(component.closeModal, 'emit');
    fixture.componentRef.setInput('isOpen', true);
    fixture.detectChanges();

    const closeButton: HTMLButtonElement = fixture.nativeElement.querySelector('.close-btn');
    closeButton.click();

    expect(closeSpy).toHaveBeenCalled();
  });

  it('should emit closeModal when the close button is clicked', () => {
    const closeSpy = vi.spyOn(component.closeModal, 'emit');
    fixture.componentRef.setInput('isOpen', true);
    fixture.detectChanges();

    const closeButton: HTMLButtonElement = fixture.nativeElement.querySelector('.btn-ghost');
    closeButton.click();

    expect(closeSpy).toHaveBeenCalled();
  });

  it('should not emit closeModal when the modal is clicked', () => {
    const closeSpy = vi.spyOn(component.closeModal, 'emit');
    fixture.componentRef.setInput('isOpen', true);
    fixture.detectChanges();

    const closeButton: HTMLButtonElement = fixture.nativeElement.querySelector('.modal-card');
    closeButton.click();

    expect(closeSpy).not.toHaveBeenCalled();
  });
});
