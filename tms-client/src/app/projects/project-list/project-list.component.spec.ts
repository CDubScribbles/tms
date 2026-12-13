/**
 * File: project-list.component.spec.ts
 * Author: Clifford Smith
 * Date: 12/12/2026
 * Description: Unit tests for the List Projects component (Sprint 3, Student C).
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';

import { ProjectListComponent, Project } from './project-list.component';
import { environment } from '../../../environments/environment';

describe('ProjectListComponent', () => {
  let fixture: ComponentFixture<ProjectListComponent>;
  let httpMock: HttpTestingController;

  const url = `${environment.apiBaseUrl}/api/projects`;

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
      name: 'Project Beta',
      description: '',
      startDate: '2021-07-01T00:00:00.000Z'
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectListComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectListComponent);
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges(); // runs ngOnInit, which sends the GET request
  });

  afterEach(() => {
    httpMock.verify(); // no unexpected requests left over
  });

  // Test 1: requests the list and shows one row per project
  it('should request all projects and show one row per project', () => {
    const req = httpMock.expectOne(url);
    expect(req.request.method).toBe('GET');
    req.flush(mockProjects);
    fixture.detectChanges();

    const rows = fixture.nativeElement.querySelectorAll('tbody tr');
    expect(rows.length).toBe(2);
    expect(rows[0].textContent).toContain('Project Alpha');
    expect(rows[0].textContent).toContain('Initial phase of the project');
  });

  // Test 2: dates show as entered, and a missing end date shows "None"
  it('should show the start and end dates, and None when there is no end date', () => {
    httpMock.expectOne(url).flush(mockProjects);
    fixture.detectChanges();

    const rows = fixture.nativeElement.querySelectorAll('tbody tr');
    expect(rows[0].textContent).toContain('Jan 1, 2021');
    expect(rows[0].textContent).toContain('Jun 1, 2021');
    expect(rows[1].textContent).toContain('None');
  });

  // Test 3: an empty list shows a friendly message
  it('should show a message when there are no projects', () => {
    httpMock.expectOne(url).flush([]);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No projects found.');
  });

  // Test 4: a failed request shows an error message
  it('should show an error message when the request fails', () => {
    httpMock.expectOne(url).flush('Server error', { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();

    const alert = fixture.nativeElement.querySelector('[role="alert"]');
    expect(alert.textContent).toContain('Unable to load projects.');
  });
});
