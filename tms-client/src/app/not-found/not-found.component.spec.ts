/**
 * File: not-found.component.spec.ts
 * Author: Clifford Smith
 * Date: 12/12/2026
 * Description: Unit tests for the Not Found component (Week 8 fix).
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NotFoundComponent } from './not-found.component';

describe('NotFoundComponent', () => {
  let fixture: ComponentFixture<NotFoundComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotFoundComponent],
      providers: [provideRouter([])] // needed for the routerLink back to Home
    }).compileComponents();

    fixture = TestBed.createComponent(NotFoundComponent);
    fixture.detectChanges();
  });

  it('should show the page-not-found message', () => {
    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('Page Not Found');
  });

  it('should link back to the home page', () => {
    const link = fixture.nativeElement.querySelector('a');
    expect(link.getAttribute('href')).toBe('/');
  });
});
