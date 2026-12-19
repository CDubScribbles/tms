/**
 * File: project-search.component.spec.ts
 * Author: Clifford Smith
 * Date: 12/19/2026
 * Description: Unit tests for the Search Projects component (Sprint 4, Student C).
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';

import { ProjectSearchComponent } from './project-search.component';
import { Project } from '../project-list/project-list.component';
import { environment } from '../../../environments/environment';

describe('ProjectSearchComponent', () => {
  let fixture: ComponentFixture<ProjectSearchComponent>;
  let component: ProjectSearchComponent;
  let httpMock: HttpTestingController;

  const url = `${environment.apiBaseUrl}/api/projects/search`;

  const mockProjects: Project[] = [
    {
      _id: 'project1',
      projectId: 1000,
      name: 'Project Alpha',
      description: 'Initial phase of the project',
      startDate: '2021-01-01T00:00:00.000Z',
      endDate: '2021-06-01T00:00:00.000Z'
    },
    {
      _id: 'project2',
      projectId: 1001,
      name: 'Alpha Two',
      description: '',
      startDate: '2021-07-01T00:00:00.000Z'
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectSearchComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectSearchComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify(); // no unexpected requests left over
  });

  // Test 1: submitting the form sends the name and shows one row per matching project,
  // with the start and end dates as entered (an empty end date shows "None")
  it('should send the name and show one row per matching project', () => {
    component.searchForm.patchValue({ name: 'alpha' });
    fixture.nativeElement.querySelector('button[type="submit"]').click();

    // The URL carries a query parameter, so match on the base URL
    const req = httpMock.expectOne((r) => r.url === url);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('name')).toBe('alpha');
    req.flush(mockProjects);
    fixture.detectChanges();

    const rows = fixture.nativeElement.querySelectorAll('tbody tr');
    expect(rows.length).toBe(2);
    expect(rows[0].textContent).toContain('Project Alpha');
    expect(rows[0].textContent).toContain('Jan 1, 2021');
    expect(rows[0].textContent).toContain('Jun 1, 2021');
    expect(rows[1].textContent).toContain('None');
  });

  // Test 2: a search with no matches shows a friendly message
  it('should show a message when no projects match', () => {
    component.searchForm.patchValue({ name: 'zzz' });
    component.search();

    httpMock.expectOne((r) => r.url === url).flush([]);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No projects match your search.');
  });

  // Test 3: a failed request shows an error message
  it('should show an error message when the request fails', () => {
    component.searchForm.patchValue({ name: 'alpha' });
    component.search();

    httpMock
      .expectOne((r) => r.url === url)
      .flush('Server error', { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();

    const alert = fixture.nativeElement.querySelector('[role="alert"]');
    expect(alert.textContent).toContain('Unable to search projects.');
  });

  // Test 4: an empty form is stopped in the browser and sends no request
  it('should ask for a project name and send no request when the form is empty', () => {
    component.search();
    fixture.detectChanges();

    httpMock.expectNone((r) => r.url === url);
    const alert = fixture.nativeElement.querySelector('[role="alert"]');
    expect(alert.textContent).toContain('Enter a project name to search.');
  });
});
