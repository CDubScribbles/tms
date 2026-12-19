/**
 * Week 8 fix: added provideRouter([]) because the home page now has RouterLink feature links,
 * and added a test that the feature links are shown.
 * Sprint 3, Student C (12/12/2026): the link test now also expects the Projects link.
 * Sprint 3 integration (12/13/2026): and the Create Project and Read Project links.
 * Sprint 4, Student C (12/19/2026): and the Search Projects link.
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
        '/projects/search' // Sprint 4, Student C
      ]);
  });
});
