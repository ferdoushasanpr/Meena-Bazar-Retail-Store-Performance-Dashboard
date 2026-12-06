import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalForm } from './modal-form';

describe('ModalForm', () => {
  let component: ModalForm;
  let fixture: ComponentFixture<ModalForm>;

  const mockCustomerData = {
    customer_id: "CUST00800",
    first_name: "Mia",
    last_name: "Davies",
    email: "mia.davies800@examplemail.com",
    city: "Manchester",
    signup_date: "2021-06-14T00:00:00",
    loyalty_tier: "Bronze",
    customer_segment: "Family shopper"
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalForm],
    }).compileComponents();

    fixture = TestBed.createComponent(ModalForm);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('entityType', "Customer");
    fixture.componentRef.setInput('initialData', mockCustomerData);

    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize correct form value', () => {
    expect(component.customerForm.get('first_name')?.value).toBe('Mia');
    expect(component.customerForm.get('last_name')?.value).toBe('Davies');
    expect(component.customerForm.get('email')?.value).toBe('mia.davies800@examplemail.com');
    expect(component.customerForm.get('city')?.value).toBe('Manchester');
  });

  describe('Template Rendering', () => {
    it('should display modal when isOpen is true', () => {
      fixture.componentRef.setInput('isOpen', true);
      fixture.detectChanges();

      const elements: HTMLElement = fixture.nativeElement;
      expect(elements.querySelector('.modal-card')).toBeTruthy();
    });

    it('should display modal when isOpen is false', () => {
      fixture.componentRef.setInput('isOpen', false);
      fixture.detectChanges();

      const elements: HTMLElement = fixture.nativeElement;
      expect(elements.querySelector('.modal-card')).toBeNull();
    });

    it('should display correct title', () => {
      const elements: HTMLElement = fixture.nativeElement;
      expect(elements.querySelector('.header-title h3')?.textContent.trim()).toContain('Update Customer');
    });

    it('should display correct subtitle', () => {
      const elements: HTMLElement = fixture.nativeElement;
      expect(elements.querySelector('.header-title p')?.textContent.trim()).toContain('Modify details for target Customer record');
    });

    it('should display Product form when entityType is Product', () => {
      fixture.componentRef.setInput('entityType', 'Product');
      fixture.detectChanges();

      const elements: HTMLElement = fixture.nativeElement;

      expect(elements.querySelector('[formControlName="product_name"]')).toBeTruthy();
      expect(elements.querySelector('[formControlName="first_name"]')).toBeNull();
    });

    it('should display Store form when entityType is Store', () => {
      fixture.componentRef.setInput('entityType', 'Store');
      fixture.detectChanges();

      const elements: HTMLElement = fixture.nativeElement;

      expect(elements.querySelector('[formControlName="store_name"]')).toBeTruthy();
    });

    it('should display Order form when entityType is Order', () => {
      fixture.componentRef.setInput('entityType', 'Order');
      fixture.detectChanges();

      const elements: HTMLElement = fixture.nativeElement;

      expect(elements.querySelector('[formControlName="order_channel"]')).toBeTruthy();
    });

    it('should display Transaction form when entityType is Transaction', () => {
      fixture.componentRef.setInput('entityType', 'Transaction');
      fixture.detectChanges();

      const elements: HTMLElement = fixture.nativeElement;

      expect(elements.querySelector('[formControlName="order_id"]')).toBeTruthy();
    });

    it('should display User form when entityType is User', () => {
      fixture.componentRef.setInput('entityType', 'User');
      fixture.detectChanges();

      const elements: HTMLElement = fixture.nativeElement;

      expect(elements.querySelector('[formControlName="user_name"]')).toBeTruthy();
    });

    it('should emit closeModal when top close button is clicked', () => {
      const closeModalSpy = vi.spyOn(component.closeModal, 'emit');

      const elementButton: HTMLButtonElement = fixture.nativeElement.querySelector('.close-btn');
      elementButton.click();

      expect(closeModalSpy).toHaveBeenCalled();
    });

    it('should emit closeModal when bottom close button is clicked', () => {
      const closeModalSpy = vi.spyOn(component.closeModal, 'emit');

      const elementButton: HTMLButtonElement = fixture.nativeElement.querySelector('.modal-footer .btn-ghost');
      elementButton.click();

      expect(closeModalSpy).toHaveBeenCalled();
    });

    it('should emit closeModal when backdrop is clicked', () => {
      const closeModalSpy = vi.spyOn(component.closeModal, 'emit');

      const elementButton: HTMLButtonElement = fixture.nativeElement.querySelector('.modal-backdrop');
      elementButton.click();

      expect(closeModalSpy).toHaveBeenCalled();
    });

    it('should emit saveData with correct Customer payload', () => {
      const saveDataSpy = vi.spyOn(component.saveData, 'emit');

      const elementButton: HTMLButtonElement = fixture.nativeElement.querySelector('.modal-footer .btn-primary');
      elementButton.click();

      expect(saveDataSpy).toHaveBeenCalledWith({
        type: "Customer",
        id: "CUST00800",
        data: {
          first_name: "Mia",
          last_name: "Davies",
          email: "mia.davies800@examplemail.com",
          city: "Manchester",
        }
      });
    });

    it('should emit saveData with correct Store payload', () => {
      const mockStore = {
        store_id: 'STORE001',
        store_name: 'Central Store',
        city: 'London'
      };

      fixture.componentRef.setInput('entityType', 'Store');
      fixture.componentRef.setInput('initialData', mockStore);
      fixture.detectChanges();

      const saveDataSpy = vi.spyOn(component.saveData, 'emit');

      component.onSave();

      expect(saveDataSpy).toHaveBeenCalledWith({
        type: 'Store',
        id: 'STORE001',
        data: {
          store_name: 'Central Store',
          city: 'London'
        }
      });
    });

    it('should emit saveData with order_item_id for Transaction', () => {
      const mockTransaction = {
        order_item_id: 'ITEM001',
        order_id: 'ORDER001',
        product_id: 'PROD001',
        quantity: 2,
        unit_price: 100,
        discount_amount: 10
      };

      fixture.componentRef.setInput('entityType', 'Transaction');
      fixture.componentRef.setInput('initialData', mockTransaction);
      fixture.detectChanges();

      const saveDataSpy = vi.spyOn(component.saveData, 'emit');

      component.onSave();

      expect(saveDataSpy).toHaveBeenCalledWith({
        type: 'Transaction',
        id: 'ITEM001',
        data: {
          order_id: 'ORDER001',
          product_id: 'PROD001',
          quantity: 2,
          unit_price: 100,
          discount_amount: 10
        }
      });
    });

    it('should not emit saveData when customer form is invalid', () => {
      const saveDataSpy = vi.spyOn(component.saveData, 'emit');

      component.customerForm.reset();

      component.onSave();

      expect(saveDataSpy).not.toHaveBeenCalled();
    });

    it('should not emit saveData when modal is closed', () => {
      fixture.componentRef.setInput('isOpen', false);
      fixture.detectChanges();

      const elements: HTMLElement = fixture.nativeElement;

      expect(elements.querySelector('.modal-card')).toBeNull();
    });

    it('should mark all customer form controls as touched when invalid', () => {
      component.customerForm.reset();

      component.onSave();

      Object.values(component.customerForm.controls).forEach(control => {
        expect(control.touched).toBe(true);
      });
    });
  });


  describe('Customer Form', () => {
    it('should mark customer form as invalid when required fields are empty', () => {
      component.customerForm.reset();

      expect(component.customerForm.invalid).toBe(true);
    });

    it('should validate customer email format', () => {
      component.customerForm.patchValue({
        first_name: 'Mia',
        last_name: 'Davies',
        email: 'invalid-email',
        city: 'Manchester'
      });

      expect(component.customerForm.get('email')?.invalid).toBe(true);
    });

    it('should reject customer fields exceeding 50 characters', () => {
      component.customerForm.patchValue({
        first_name: 'Lorem ipsum dolor sit, amet consectetur adipisicing elit. Exercitationem placeat modi, ut, voluptatem explicabo error omnis libero numquam dolor, magni assumenda totam voluptates officia cum voluptate sapiente adipisci dolorem! Aliquid quisquam doloribus sint modi. Dignissimos aperiam, quis repellat nulla, necessitatibus officiis beatae amet assumenda reprehenderit totam et, enim animi non quae?'
      });

      expect(component.customerForm.get('first_name')?.hasError('maxlength')).toBe(true);
    });

    it('should accept valid customer data', () => {
      component.customerForm.setValue({
        first_name: 'Mia',
        last_name: 'Davies',
        email: 'mia@example.com',
        city: 'Manchester'
      });

      expect(component.customerForm.valid).toBe(true);
    });
  });

  describe('Product Form', () => {
    it('should initialize product form with initial data', () => {
      const mockProduct = {
        product_id: 'PROD001',
        product_name: 'Laptop',
        category: 'Electronics',
        brand: 'Dell',
        unit_cost: 500,
        unit_price: 750,
        vat_rate: 15
      };

      fixture.componentRef.setInput('entityType', 'Product');
      fixture.componentRef.setInput('initialData', mockProduct);

      fixture.detectChanges();

      expect(component.productForm.value).toEqual({
        product_name: 'Laptop',
        category: 'Electronics',
        brand: 'Dell',
        unit_cost: 500,
        unit_price: 750,
        vat_rate: 15
      });
    });

    it('should reject negative product prices', () => {
      component.productForm.patchValue({
        unit_cost: -10,
        unit_price: -20
      });

      expect(component.productForm.get('unit_cost')?.hasError('min')).toBe(true);
      expect(component.productForm.get('unit_price')?.hasError('min')).toBe(true);
    });

    it('should reject negative VAT rate', () => {
      component.productForm.patchValue({
        vat_rate: -5
      });

      expect(component.productForm.get('vat_rate')?.hasError('min')).toBe(true);
    });
  });
});
