import { TestBed } from '@angular/core/testing';
import { ToastService } from './toast-service';
import { ToastrService } from 'ngx-toastr';

describe('ToastService', () => {
  let service: ToastService;

  const mockToastr = {
    success: vi.fn(),
    error: vi.fn()
  }

  beforeEach(() => {
    vi.clearAllMocks();

    TestBed.configureTestingModule({
      providers: [
        {
          provide: ToastrService,
          useValue: mockToastr
        }
      ]
    });
    service = TestBed.inject(ToastService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Testing Success', () => {
    it('should call toastr.success', () => {
      service.showSuccess('Added', 'Successfully added the item.');
      expect(mockToastr.success).toHaveBeenCalledWith('Added', 'Successfully added the item.');
    });

    it('should not call toastr.success when title is empty', () => {
      service.showSuccess('', 'Successfully added the item.');
      expect(mockToastr.success).not.toHaveBeenCalledWith('', 'Successfully added the item.');
    });

    it('should not call toastr.success when message is empty', () => {
      service.showSuccess('Added', '');
      expect(mockToastr.success).not.toHaveBeenCalledWith('Added', '');
    });

    it('should not call toastr.success when title and message are empty', () => {
      service.showSuccess('', '');
      expect(mockToastr.success).not.toHaveBeenCalledWith('', '');
    });

    it('should call toastr.success only once', () => {
      service.showSuccess('Added', 'Successfully added.');
      expect(mockToastr.success).toHaveBeenCalledTimes(1);
    });

    it('should not call toastr.error when showing success', () => {
      service.showSuccess('Added', 'Successfully added.');
      expect(mockToastr.error).not.toHaveBeenCalled();
    });
  });

  describe('Testing Error', () => {
    it('should call toastr.error', () => {
      service.showError('Error', 'Something went wrong.');
      expect(mockToastr.error).toHaveBeenCalledWith('Error 😂', 'Something went wrong.');
    });

    it('should not call toastr.error when title is empty', () => {
      service.showError('', 'Something went wrong.');
      expect(mockToastr.error).not.toHaveBeenCalledWith('', 'Something went wrong.');
    });

    it('should not call toastr.error when message is empty', () => {
      service.showError('Error', '');
      expect(mockToastr.error).not.toHaveBeenCalledWith('Error 😂', '');
    });

    it('should not call toastr.error when title and message are empty', () => {
      service.showError('Error', 'Something went wrong.');
      expect(mockToastr.error).not.toHaveBeenCalledWith('', '');
    });

    it('should call toastr.error only once', () => {
      service.showError('Error', 'Something went wrong.');
      expect(mockToastr.error).toHaveBeenCalledTimes(1);
    });

    it('should not call toastr.success when showing error', () => {
      service.showError('Error', 'Something went wrong.');
      expect(mockToastr.success).not.toHaveBeenCalled();
    });
  });
});
