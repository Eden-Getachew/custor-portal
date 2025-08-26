import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { FileUploadComponent } from './file-upload.component';
import { AuthService } from '../../core/services/auth.service';
import { FileService } from '../../core/services/file.service';
import { CommentThreadComponent } from '../../shared/comment-thread/comment-thread.component';

describe('FileUploadComponent', () => {
  let component: FileUploadComponent;
  let fixture: ComponentFixture<FileUploadComponent>;
  let httpMock: HttpTestingController;
  let authService: AuthService;

  beforeEach(async () => {
    const authServiceMock = {
      getCurrentUser: jasmine.createSpy('getCurrentUser').and.returnValue({
        userKey: 2,
        email: 'admin@example.com',
        role: 'Admin'
      }),
      hasRole: jasmine.createSpy('hasRole').and.callFake(role => role === 'Admin')
    };

    await TestBed.configureTestingModule({
      imports: [FileUploadComponent, HttpClientTestingModule, FormsModule],
      providers: [
        FileService,
        { provide: AuthService, useValue: authServiceMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(FileUploadComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(AuthService);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load files on init', () => {
    const mockFiles = [
      { fileKey: 1, name: 'test.pdf', type: 'PDF', size: 1024, version: 1, uploadedBy: 'admin@example.com', timestamp: '2025-06-26T09:00:00Z', projectKey: 1, filePath: 'uploads/test.pdf', isCurrent: true }
    ];
    component.ngOnInit();
    const req = httpMock.expectOne('http://localhost:7294/api/files');
    expect(req.request.method).toBe('GET');
    req.flush(mockFiles);
    expect(component.files).toEqual(mockFiles);
  });

  it('should set error message if no file is selected', () => {
    component.selectedFile = null;
    component.uploadFile();
    expect(component.errorMessage).toBe('Please select a file.');
  });

  it('should set error message if no file type is selected', () => {
    component.selectedFile = new File([''], 'test.pdf');
    component.fileType = '';
    component.uploadFile();
    expect(component.errorMessage).toBe('Please select a file type.');
  });

  it('should set error message if no project key is entered', () => {
    component.selectedFile = new File([''], 'test.pdf');
    component.fileType = 'PDF';
    component.projectKey = null;
    component.uploadFile();
    expect(component.errorMessage).toBe('Please enter a valid project key.');
  });

  it('should set error message if file size exceeds 5MB', () => {
    component.selectedFile = new File([''], 'test.pdf', { type: 'application/pdf' });
    spyOnProperty(component.selectedFile, 'size').and.returnValue(6 * 1024 * 1024);
    component.fileType = 'PDF';
    component.projectKey = 1;
    component.uploadFile();
    expect(component.errorMessage).toBe('File size exceeds limit of 5MB.');
  });

  it('should upload file and refresh file list on success', () => {
    component.selectedFile = new File([''], 'test.pdf');
    component.fileType = 'PDF';
    component.projectKey = 1;
    component.uploadFile();

    const req = httpMock.expectOne('http://localhost:7294/api/files/upload');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.get('projectKey')).toBe('1');
    expect(req.request.body.get('fileType')).toBe('PDF');
    req.flush({ fileKey: 2 });

    const filesReq = httpMock.expectOne('http://localhost:7294/api/files');
    filesReq.flush([{ fileKey: 2, name: 'test.pdf', type: 'PDF', size: 1024, version: 1, uploadedBy: 'admin@example.com', timestamp: '2025-06-26T09:00:00Z', projectKey: 1, filePath: 'Uploads/test.pdf', isCurrent: true }]);

    expect(component.successMessage).toContain('File uploaded successfully');
    expect(component.selectedFile).toBeNull();
    expect(component.projectKey).toBeNull();
    expect(component.fileType).toBe('');
  });

  it('should display error message on upload failure', () => {
    component.selectedFile = new File([''], 'test.pdf');
    component.fileType = 'PDF';
    component.projectKey = 1;
    component.uploadFile();

    const req = httpMock.expectOne('http://localhost:7294/api/projects/files/upload');
    req.flush({ message: 'Invalid project key.' }, { status: 400, statusText: 'Bad Request' });

    expect(component.errorMessage).toBe('Invalid file, project key, or file type.');
  });
});