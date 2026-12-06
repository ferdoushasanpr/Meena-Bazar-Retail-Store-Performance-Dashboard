import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Sidebar } from './sidebar';
import { signal } from '@angular/core';
import { UserService } from '../../pages/services/user-service';
import { provideRouter } from '@angular/router';

describe('Sidebar', () => {
  let component: Sidebar;
  let fixture: ComponentFixture<Sidebar>;

  const mockUserService = {
    userData: signal<any>({
      user_name: 'IT Team',
      user_role: 'user'
    })
  }

  beforeEach(async () => {
    vi.clearAllMocks();

    mockUserService.userData.set({
      user_name: 'IT Team',
      user_role: 'user'
    });

    await TestBed.configureTestingModule({
      imports: [Sidebar],
      providers: [
        provideRouter([]),
        {
          provide: UserService,
          useValue: mockUserService
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Sidebar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should select correct nav link page', () => {
    component.selectItem('Sales Analytics');
    expect(component.activeItem).toBe('Sales Analytics');
  });

  describe('Submenu Rendering', () => {
    it('should display dropdown nav menu', () => {
      component.isDropdownOpen.set(false);
      fixture.detectChanges();
      expect(component.isDropdownOpen()).toBe(false);

      const element: HTMLElement = fixture.nativeElement.querySelector('.dropdown-toggle');
      element.click();

      expect(component.isDropdownOpen()).toBe(true);
    });

    it('should not display dropdown nav menu', () => {
      component.isDropdownOpen.set(true);
      fixture.detectChanges();
      expect(component.isDropdownOpen()).toBe(true);

      const element: HTMLElement = fixture.nativeElement.querySelector('.dropdown-toggle');
      element.click();

      expect(component.isDropdownOpen()).toBe(false);
    });

    it('should display submenu when dropdown is opened', () => {
      component.isDropdownOpen.set(true);
      fixture.detectChanges();

      const element: HTMLElement = fixture.nativeElement;
      expect(element.querySelector('.submenu')).toBeTruthy();
    });

    it('should not display submenu when dropdown is closed', () => {
      component.isDropdownOpen.set(false);
      fixture.detectChanges();

      const element: HTMLElement = fixture.nativeElement;
      expect(element.querySelector('.submenu')).toBeNull();
    });

    it('should display all expected submenu items for admin users', () => {
      mockUserService.userData.set({
        user_name: 'Admin Team',
        user_role: 'admin'
      });
      fixture.detectChanges();

      component.isDropdownOpen.set(true);
      fixture.detectChanges();

      const elements: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.submenu-item');
      expect(Array.from(elements).map(item => item.textContent.trim())).toEqual([
        'Users',
        'Customers',
        'Products',
        'Stores',
        'Orders',
        'Transactions'
      ]);
    });

    it('should display all expected submenu items for regular users', () => {
      component.isDropdownOpen.set(true);
      fixture.detectChanges();

      const elements: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.submenu-item');
      expect(Array.from(elements).map(item => item.textContent.trim())).toEqual([
        'Customers',
        'Products',
        'Stores',
        'Orders',
        'Transactions'
      ]);
    });
  });

  describe('Sidebar Toggle Functionality', () => {
    it('should open sidebar when burger button is clicked in mobile view', () => {
      component.isSidebarOpen = false;

      const elementButton: HTMLButtonElement = fixture.nativeElement.querySelector('.menu-trigger');
      elementButton.click();

      expect(component.isSidebarOpen).toBe(true);
    });

    it('should close sidebar when close button is clicked in mobile view', () => {
      component.isSidebarOpen = true;

      const elementButton: HTMLButtonElement = fixture.nativeElement.querySelector('.mobile-close');
      elementButton.click();

      expect(component.isSidebarOpen).toBe(false);
    });
  });

  describe('Role Based Menu Rendering', () => {
    it('should not display Users menu for regular users', () => {
      component.isDropdownOpen.set(true);
      fixture.detectChanges();

      const elements: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.submenu-item');
      expect(Array.from(elements).map(item => item.textContent.trim())).not.toContain('Users')
    });

    it('should display Users menu for admin users', () => {
      mockUserService.userData.set({
        user_name: 'Admin Team',
        user_role: 'admin'
      });
      fixture.detectChanges();

      component.isDropdownOpen.set(true);
      fixture.detectChanges();

      const elements: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.submenu-item');
      expect(Array.from(elements).map(item => item.textContent.trim())).toContain('Users');
    });
  });

  describe('User Profile Option Rendering', () => {
    it('should display correct user name initials', () => {
      const element: HTMLElement = fixture.nativeElement;
      expect(element.querySelector('.avatar')?.textContent.trim()).toContain('IT');
    });

    it('should display correct user name', () => {
      const element: HTMLElement = fixture.nativeElement;
      expect(element.querySelector('.user-name')?.textContent.trim()).toContain('IT Team');
    });

    it('should display user profile modal when user profile option is clicked', () => {
      component.isOpen.set(false);
      fixture.detectChanges();
      expect(component.isOpen()).toBe(false);

      const element: HTMLElement = fixture.nativeElement.querySelector('.user-profile');
      element.click();

      fixture.detectChanges();
      expect(component.isOpen()).toBe(true);
    });

    it('should not display user profile modal when handleProfileModalClose is triggered', () => {
      component.isOpen.set(true);
      fixture.detectChanges();
      expect(component.isOpen()).toBe(true);

      component.handleProfileModalClose();

      fixture.detectChanges();
      expect(component.isOpen()).toBe(false);
    });
  });
});
