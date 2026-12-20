/**
 * Week 8 fix: updated for the new header and navigation bar.
 *   1. Added provideRouter([]) because the nav links (RouterLink) need the router in the test.
 *   2. Replaced the starter-title check (the old "Welcome to the MEAN Stack Starter Project" heading is gone)
 *      with a check for the new project name in the header.
 *   3. Added a test that every task page has a working link in the navigation bar.
 * Sprint 3, Student C (12/12/2026): the nav test now also expects the Projects link.
 * Sprint 4, Student C (12/19/2026): and the Search Projects link.
 * Sprint 4 UI polish (12/19/2026): added a test that the links are grouped under Tasks and Projects.
 * Sprint 4, Student B (12/19/2026): added the Delete Project navigation link to the nav test.
 */

import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      // Week 8 fix: router providers for the RouterLink directives in the nav
      providers: [provideRouter([])]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have the 'ets-client' title`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('ets-client');
  });

  // Week 8 fix: replaces the old starter-heading test
  it('should render the project name in the header', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.brand')?.textContent).toContain('Task Management System');
  });

  // Week 8 fix: new test for the navigation bar
  it('should link to every task page in the navigation bar', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const links = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('nav a')
    ).map((a) => a.getAttribute('href'));

    expect(links).toEqual([
      '/',
      '/tasks',
      '/tasks/create',
      '/tasks/read',
      '/tasks/search',
      '/tasks/delete',
      '/projects', // Sprint 3, Student C
      '/projects/create',
      '/projects/read', // Sprint 3 integration: nav link for Student B's Read Project page
      '/projects/update', // Sprint 4 integration: nav link for Student A's Update Project page
      '/projects/search', // Sprint 4, Student C: nav link for the Search Projects page
      '/projects/delete' // Sprint 4, Student B: nav link for the Delete Project page
    ]);
  });

  // Sprint 4 UI polish: new test for the grouped navigation (Tasks group and Projects group)
  it('should group the navigation links under Tasks and Projects', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const nav = fixture.nativeElement as HTMLElement;

    const labels = Array.from(nav.querySelectorAll('.nav-group-label')).map((l) => l.textContent?.trim());
    expect(labels).toEqual(['Tasks', 'Projects']);

    const groups = nav.querySelectorAll('.nav-group');
    expect(groups.length).toBe(2);
    expect(groups[0].querySelectorAll('a').length).toBe(5);
    expect(groups[1].querySelectorAll('a').length).toBe(6);
  });
});
