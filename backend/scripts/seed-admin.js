"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const mongoose_1 = __importDefault(require("mongoose"));
const bcryptjs_1 = require("bcryptjs");
const MONGO_URI = process.env.MONGO_URI ?? 'mongodb://localhost:27017/ladoniso';
const UserSchema = new mongoose_1.default.Schema({
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    roles: { type: [String], default: ['ADMIN'] },
    ecoleId: { type: String, required: true },
    mfaSecret: { type: String, default: null },
}, { timestamps: true });
const UserModel = mongoose_1.default.model('User', UserSchema);
async function seed() {
    await mongoose_1.default.connect(MONGO_URI);
    console.log('Connecté à MongoDB');
    const email = 'admin@ecole-bamako.ml';
    const password = 'Admin1234!';
    const ecoleId = '65f0000000000000000ec01e';
    const exists = await UserModel.findOne({ email });
    if (exists) {
        console.log(`Compte ${email} déjà existant — rien à faire.`);
        await mongoose_1.default.disconnect();
        return;
    }
    const passwordHash = await (0, bcryptjs_1.hash)(password, 12);
    await UserModel.create({ email, passwordHash, roles: ['ADMIN'], ecoleId, mfaSecret: null });
    console.log('✅ Compte admin créé :');
    console.log(`   Email    : ${email}`);
    console.log(`   Mot de passe : ${password}`);
    console.log(`   ecoleId  : ${ecoleId}`);
    console.log('→ Changez le mot de passe après la première connexion.');
    await mongoose_1.default.disconnect();
}
seed().catch((err) => { console.error(err); process.exit(1); });
//# sourceMappingURL=seed-admin.js.map