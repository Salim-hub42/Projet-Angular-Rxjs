import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadoutBag } from './loadout-bag';

describe('LoadoutBag', () => {
  let component: LoadoutBag;
  let fixture: ComponentFixture<LoadoutBag>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadoutBag],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadoutBag);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
