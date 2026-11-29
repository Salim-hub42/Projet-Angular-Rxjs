import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GearCatalog } from './gear-catalog';

describe('GearCatalog', () => {
  let component: GearCatalog;
  let fixture: ComponentFixture<GearCatalog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GearCatalog],
    }).compileComponents();

    fixture = TestBed.createComponent(GearCatalog);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
