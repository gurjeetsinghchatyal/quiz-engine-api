import { QuestionsController } from './questions.controller';
import { AttemptsController } from '../attempts/attempts.controller';
import { ROLES_KEY } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

describe('Authorization Roles', () => {
  it('Admin should be required for creating questions', () => {
    const roles = Reflect.getMetadata(ROLES_KEY, QuestionsController.prototype.create);
    expect(roles).toContain(Role.ADMIN);
    expect(roles).not.toContain(Role.USER);
  });

  it('User should be required for submitting quiz', () => {
    const roles = Reflect.getMetadata(ROLES_KEY, AttemptsController.prototype.submitQuiz);
    expect(roles).toContain(Role.USER);
    expect(roles).not.toContain(Role.ADMIN);
  });
});
