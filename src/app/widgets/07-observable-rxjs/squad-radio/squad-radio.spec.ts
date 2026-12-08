import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SquadRadio } from './squad-radio';

describe('SquadeRadio', () => {
  let component: SquadRadio;
  let fixture: ComponentFixture<SquadRadio>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SquadRadio],
    }).compileComponents();

    fixture = TestBed.createComponent(SquadRadio);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
