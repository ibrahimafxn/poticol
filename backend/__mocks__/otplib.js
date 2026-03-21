// Mock manuel de otplib pour éviter les problèmes ESM dans Jest
module.exports = {
  verifySync: jest.fn().mockReturnValue({ valid: true, delta: 0 }),
  generateSync: jest.fn().mockReturnValue('123456'),
  generateSecret: jest.fn().mockReturnValue('MOCKSECRETBASE32'),
};
