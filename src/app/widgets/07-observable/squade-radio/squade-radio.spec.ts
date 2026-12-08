import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SquadeRadio } from './squade-radio';

describe('SquadeRadio', () => {
  let component: SquadeRadio;
  let fixture: ComponentFixture<SquadeRadio>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SquadeRadio],
    }).compileComponents();

    fixture = TestBed.createComponent(SquadeRadio);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
