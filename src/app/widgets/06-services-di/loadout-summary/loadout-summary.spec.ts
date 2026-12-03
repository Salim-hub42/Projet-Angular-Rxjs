import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadoutSummary } from './loadout-summary';

describe('LoadoutSummary', () => {
  let component: LoadoutSummary;
  let fixture: ComponentFixture<LoadoutSummary>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadoutSummary],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadoutSummary);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
