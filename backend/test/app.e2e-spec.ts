import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { JwtService } from '@nestjs/jwt';
import { getModelToken } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AppModule } from './../src/app.module';
import { AuthService } from './../src/auth/auth.service';
import { UploadService } from './../src/upload/upload.service';
import { Eleve, EleveDocument } from './../src/eleves/eleve.schema';

// ── Variables d'environnement pour les tests ──────────────────────────────
const JWT_SECRET = 'ci-test-secret-256-bits-minimum-length-here';
process.env['MONGO_URI'] =
  process.env['MONGO_URI'] ?? 'mongodb://localhost:27017/ent_e2e_test';
process.env['JWT_SECRET'] = JWT_SECRET;
process.env['KEYCLOAK_AUTH_SERVER_URL'] = 'http://localhost:8080';
process.env['KEYCLOAK_REALM'] = 'ent-maternelle';
process.env['KEYCLOAK_CLIENT_ID'] = 'ent-backend';
process.env['KEYCLOAK_CLIENT_SECRET'] = 'ci-test-secret';
process.env['REDIS_URL'] = 'redis://localhost:6379';
process.env['VAULT_ADDR'] = 'http://localhost:8200';
process.env['VAULT_TOKEN'] = 'ci-test-token';
process.env['MINIO_ENDPOINT'] = 'localhost';
process.env['MINIO_PORT'] = '9000';
process.env['MINIO_USE_SSL'] = 'false';
process.env['MINIO_ACCESS_KEY'] = 'minioadmin';
process.env['MINIO_SECRET_KEY'] = 'ci-test-secret';
process.env['MINIO_BUCKET_PHOTOS'] = 'ent-photos-test';

// ── Helpers ───────────────────────────────────────────────────────────────
function makeToken(
  jwtService: JwtService,
  roles: string[],
  opts: { userId?: string; mfaVerified?: boolean } = {},
) {
  return jwtService.sign(
    {
      sub: opts.userId ?? new Types.ObjectId().toHexString(),
      email: 'test@ent.ml',
      realm_access: { roles },
      mfa_verified: opts.mfaVerified ?? true,
    },
    { secret: JWT_SECRET },
  );
}

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;
  let jwtService: JwtService;
  let eleveModel: Model<EleveDocument>;

  const ecoleId = new Types.ObjectId();

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(UploadService)
      .useValue({
        onModuleInit: async () => {},
        uploadPhoto: jest.fn().mockResolvedValue('ecole/eleve/photo.jpg'),
        getSignedUrl: jest.fn().mockResolvedValue('https://minio.test/photo.jpg'),
        deletePhoto: jest.fn().mockResolvedValue(undefined),
      })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();

    jwtService = moduleFixture.get<JwtService>(JwtService);
    eleveModel = moduleFixture.get<Model<EleveDocument>>(getModelToken(Eleve.name));
    await eleveModel.deleteMany({});
  });

  afterAll(async () => {
    await eleveModel.deleteMany({});
    await app.close();
  });

  // ── Route racine ─────────────────────────────────────────────────────────
  describe('GET /', () => {
    it('retourne 200 Hello World!', () => {
      return request(app.getHttpServer()).get('/').expect(200).expect('Hello World!');
    });
  });

  // ── Auth ─────────────────────────────────────────────────────────────────
  describe('POST /api/v1/auth/login', () => {
    it('retourne 401 si les identifiants Keycloak sont invalides', () => {
      return request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ email: 'bad@test.ml', password: 'wrong' })
        .expect(401);
    });
  });

  describe('POST /api/v1/auth/refresh', () => {
    it('retourne 401 avec un refresh token invalide', () => {
      return request(app.getHttpServer())
        .post('/api/v1/auth/refresh')
        .send({ refresh_token: 'invalid-token' })
        .expect(401);
    });
  });

  describe('POST /api/v1/auth/logout', () => {
    it('retourne 401 sans token JWT', () => {
      return request(app.getHttpServer())
        .post('/api/v1/auth/logout')
        .send({ refresh_token: 'dummy' })
        .expect(401);
    });

    it('retourne 204 avec un token JWT valide', () => {
      const token = makeToken(jwtService, ['DIRECTEUR'], { mfaVerified: true });
      return request(app.getHttpServer())
        .post('/api/v1/auth/logout')
        .set('Authorization', `Bearer ${token}`)
        .send({ refresh_token: 'dummy-token' })
        .expect(204);
    });
  });

  describe('POST /api/v1/auth/mfa/verify', () => {
    it('retourne 401 sans token', () => {
      return request(app.getHttpServer())
        .post('/api/v1/auth/mfa/verify')
        .send({ totp_code: '123456' })
        .expect(401);
    });

    it('retourne 200 avec un token DIRECTEUR + MFA vérifié', () => {
      const token = makeToken(jwtService, ['DIRECTEUR'], { mfaVerified: true });
      return request(app.getHttpServer())
        .post('/api/v1/auth/mfa/verify')
        .set('Authorization', `Bearer ${token}`)
        .send({ totp_code: '123456', user_id: 'test-user' })
        .expect(200);
    });
  });

  // ── Élèves ────────────────────────────────────────────────────────────────
  describe('GET /api/v1/eleves', () => {
    it('retourne 401 sans authentification', () => {
      return request(app.getHttpServer())
        .get(`/api/v1/eleves?ecoleId=${ecoleId}`)
        .expect(401);
    });

    it('retourne 403 si MFA non vérifié pour DIRECTEUR', () => {
      const token = makeToken(jwtService, ['DIRECTEUR'], { mfaVerified: false });
      return request(app.getHttpServer())
        .get(`/api/v1/eleves?ecoleId=${ecoleId}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(403);
    });

    it('retourne 200 avec liste vide pour DIRECTEUR + MFA', async () => {
      const token = makeToken(jwtService, ['DIRECTEUR'], { mfaVerified: true });
      const res = await request(app.getHttpServer())
        .get(`/api/v1/eleves?ecoleId=${ecoleId}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);
      expect(Array.isArray(res.body)).toBe(true);
    });
  });

  describe('POST /api/v1/eleves', () => {
    it('retourne 201 et crée un élève (DIRECTEUR)', async () => {
      const token = makeToken(jwtService, ['DIRECTEUR'], { mfaVerified: true });
      const res = await request(app.getHttpServer())
        .post('/api/v1/eleves')
        .set('Authorization', `Bearer ${token}`)
        .send({
          ecoleId: ecoleId.toHexString(),
          prenom: 'Awa',
          nom: 'Diallo',
          dateNaissance: '2020-05-01',
        })
        .expect(201);

      expect(res.body.prenom).toBe('Awa');
      expect(res.body.actif).toBe(true);
    });

    it('retourne 403 si PARENT tente de créer', () => {
      const token = makeToken(jwtService, ['PARENT'], { mfaVerified: true });
      return request(app.getHttpServer())
        .post('/api/v1/eleves')
        .set('Authorization', `Bearer ${token}`)
        .send({
          ecoleId: ecoleId.toHexString(),
          prenom: 'Test',
          nom: 'Test',
          dateNaissance: '2021-01-01',
        })
        .expect(403);
    });
  });

  describe('GET /api/v1/eleves/:id', () => {
    it('retourne 404 si l\'élève n\'existe pas', () => {
      const token = makeToken(jwtService, ['DIRECTEUR'], { mfaVerified: true });
      return request(app.getHttpServer())
        .get(`/api/v1/eleves/${new Types.ObjectId()}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(404);
    });

    it('retourne 200 et l\'élève pour DIRECTEUR', async () => {
      const token = makeToken(jwtService, ['DIRECTEUR'], { mfaVerified: true });
      const createRes = await request(app.getHttpServer())
        .post('/api/v1/eleves')
        .set('Authorization', `Bearer ${token}`)
        .send({
          ecoleId: ecoleId.toHexString(),
          prenom: 'Moussa',
          nom: 'Keita',
          dateNaissance: '2021-03-15',
        })
        .expect(201);

      const id = createRes.body._id as string;
      const getRes = await request(app.getHttpServer())
        .get(`/api/v1/eleves/${id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(getRes.body.prenom).toBe('Moussa');
    });

    it('retourne 403 si PARENT accède à un élève non lié', async () => {
      const dirToken = makeToken(jwtService, ['DIRECTEUR'], { mfaVerified: true });
      const parentId = new Types.ObjectId().toHexString();
      const parentToken = makeToken(jwtService, ['PARENT'], {
        userId: parentId,
        mfaVerified: true,
      });

      const createRes = await request(app.getHttpServer())
        .post('/api/v1/eleves')
        .set('Authorization', `Bearer ${dirToken}`)
        .send({
          ecoleId: ecoleId.toHexString(),
          prenom: 'Fatou',
          nom: 'Traore',
          dateNaissance: '2020-08-20',
        })
        .expect(201);

      return request(app.getHttpServer())
        .get(`/api/v1/eleves/${createRes.body._id as string}`)
        .set('Authorization', `Bearer ${parentToken}`)
        .expect(403);
    });
  });

  describe('PUT /api/v1/eleves/:id', () => {
    it('retourne 200 et met à jour l\'élève (ENSEIGNANT)', async () => {
      const token = makeToken(jwtService, ['ENSEIGNANT', 'DIRECTEUR'], { mfaVerified: true });
      const createRes = await request(app.getHttpServer())
        .post('/api/v1/eleves')
        .set('Authorization', `Bearer ${token}`)
        .send({
          ecoleId: ecoleId.toHexString(),
          prenom: 'Ibrahim',
          nom: 'Coulibaly',
          dateNaissance: '2019-11-10',
        })
        .expect(201);

      const id = createRes.body._id as string;
      const putRes = await request(app.getHttpServer())
        .put(`/api/v1/eleves/${id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ prenom: 'Ibou' })
        .expect(200);

      expect(putRes.body.prenom).toBe('Ibou');
    });

    it('retourne 404 si l\'élève n\'existe pas', () => {
      const token = makeToken(jwtService, ['DIRECTEUR'], { mfaVerified: true });
      return request(app.getHttpServer())
        .put(`/api/v1/eleves/${new Types.ObjectId()}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ prenom: 'Test' })
        .expect(404);
    });
  });

  describe('DELETE /api/v1/eleves/:id', () => {
    it('retourne 204 et archive l\'élève (DIRECTEUR)', async () => {
      const token = makeToken(jwtService, ['DIRECTEUR'], { mfaVerified: true });
      const createRes = await request(app.getHttpServer())
        .post('/api/v1/eleves')
        .set('Authorization', `Bearer ${token}`)
        .send({
          ecoleId: ecoleId.toHexString(),
          prenom: 'Salif',
          nom: 'Dembele',
          dateNaissance: '2020-02-28',
        })
        .expect(201);

      const id = createRes.body._id as string;
      await request(app.getHttpServer())
        .delete(`/api/v1/eleves/${id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(204);

      // L'élève archivé ne doit pas apparaître dans la liste (actif=false)
      const listRes = await request(app.getHttpServer())
        .get(`/api/v1/eleves?ecoleId=${ecoleId}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      const archived = (listRes.body as Array<{ _id: string }>).find((e) => e._id === id);
      expect(archived).toBeUndefined();
    });

    it('retourne 404 si l\'élève n\'existe pas', () => {
      const token = makeToken(jwtService, ['DIRECTEUR'], { mfaVerified: true });
      return request(app.getHttpServer())
        .delete(`/api/v1/eleves/${new Types.ObjectId()}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(404);
    });

    it('retourne 403 si PARENT tente d\'archiver', () => {
      const token = makeToken(jwtService, ['PARENT'], { mfaVerified: true });
      return request(app.getHttpServer())
        .delete(`/api/v1/eleves/${new Types.ObjectId()}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(403);
    });
  });

  // ── PARENT : filtre par parentIds ─────────────────────────────────────────
  describe('Filtre PARENT', () => {
    it('PARENT ne voit que ses propres enfants', async () => {
      const parentId = new Types.ObjectId();
      const parentToken = makeToken(jwtService, ['PARENT'], {
        userId: parentId.toHexString(),
        mfaVerified: true,
      });
      const ecole2 = new Types.ObjectId();

      await eleveModel.create({
        ecoleId: ecole2,
        prenom: 'Enfant1',
        nom: 'Test',
        dateNaissance: new Date('2021-01-01'),
        parentIds: [parentId],
        actif: true,
      });
      await eleveModel.create({
        ecoleId: ecole2,
        prenom: 'Enfant2',
        nom: 'Test',
        dateNaissance: new Date('2021-06-01'),
        parentIds: [],
        actif: true,
      });

      const res = await request(app.getHttpServer())
        .get(`/api/v1/eleves?ecoleId=${ecole2}`)
        .set('Authorization', `Bearer ${parentToken}`)
        .expect(200);

      const list = res.body as Array<{ prenom: string }>;
      expect(list.length).toBe(1);
      expect(list[0].prenom).toBe('Enfant1');

      await eleveModel.deleteMany({ ecoleId: ecole2 });
    });
  });

  // ── AuthService méthodes directes ─────────────────────────────────────────
  describe('AuthService', () => {
    it('generateTotpSecret retourne un secret et une URL otpauth', () => {
      const authService = app.get<AuthService>(AuthService);
      const result = authService.generateTotpSecret();
      expect(result.secret).toBeTruthy();
      expect(result.otpauthUrl).toContain('otpauth://totp/');
    });
  });
});
