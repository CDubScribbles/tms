/**
 * Week 8 fix: added provideRouter([]) because the home page now has RouterLink feature links,
 * and added a test that the feature links are shown.
 * Sprint 3, Student C (12/12/2026): the link test now also expects the Projects link.
 * Sprint 3 integration (12/13/2026): and the Create Project and Read Project links.
 * Sprint 4, Student C (12/19/2026): and the Search Projects link.
 * Sprint 4 UI polish (12/19/2026): added a test for the Tasks and Projects cards.
 * Sprint 4 integration (12/20/2026): the link test also expects the Delete Project link, and the Projects card has six actions.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { HomeComponent } from './home.component';
import { environment } from '../../environments/environment';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent, HttpClientTestingModule],
      providers: [provideRouter([])] // Week 8 fix: router providers for RouterLink
    })
    .compileComponents();

    httpTestingController = TestBed.inject(HttpTestingController);

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Week 8 fix: new test for the feature links
  it('should show a link for each task feature', () => {
    const links = Array.from(fixture.nativeElement.querySelectorAll('.feature-list a'))
      .map((a: any) => a.getAttribute('href'));
      expect(links).toEqual([
        '/tasks',
        '/tasks/create',
        '/tasks/read',
        '/tasks/search',
        '/tasks/delete',
        '/projects',
        '/projects/create',
        '/projects/read',
        '/projects/update', // Sprint 4, Student A
        '/projects/search', // Sprint 4, Student C
        '/projects/delete' // Sprint 4, Student B (added to Home in the Sprint 4 integration)
      ]);
  });

  // Sprint 4 UI polish: new test for the two feature cards (five Tasks actions, six Projects actions after the Sprint 4 integration)
  it('should show a Tasks card and a Projects card with their actions', () => {
    const headings = Array.from(fixture.nativeElement.querySelectorAll('.feature-card h2'))
      .map((h: any) => h.textContent.trim());
    expect(headings).toEqual(['Tasks', 'Projects']);

    const cards = fixture.nativeElement.querySelectorAll('.feature-card');
    expect(cards[0].querySelectorAll('a.action').length).toBe(5);
    expect(cards[1].querySelectorAll('a.action').length).toBe(6); // Sprint 4 integration: Delete Project added
  });
});
