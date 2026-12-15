import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommandPost } from './command-post';

describe('CommandPost', () => {
  let component: CommandPost;
  let fixture: ComponentFixture<CommandPost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommandPost],
    }).compileComponents();

    fixture = TestBed.createComponent(CommandPost);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
