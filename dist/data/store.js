"use strict";
// ─────────────────────────────────────────────────────────────────────────────
// DotX / iFarm Africa — In-memory Data Store
// In production this would be backed by a database (e.g. PostgreSQL + Redis)
// ─────────────────────────────────────────────────────────────────────────────
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllUsers = getAllUsers;
exports.getUserById = getUserById;
exports.getUserByEmail = getUserByEmail;
exports.saveUser = saveUser;
exports.deleteUser = deleteUser;
exports.getAllIntroductions = getAllIntroductions;
exports.saveIntroduction = saveIntroduction;
exports.getIntroductionById = getIntroductionById;
exports.getLiveUsers = getLiveUsers;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const DATA_DIR = path.join(__dirname, '../../data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const INTROS_FILE = path.join(DATA_DIR, 'introductions.json');
function ensureDataDir() {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }
}
function readJSON(filePath, fallback) {
    try {
        if (fs.existsSync(filePath)) {
            return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        }
    }
    catch {
        // corrupt file — return fallback
    }
    return fallback;
}
function writeJSON(filePath, data) {
    ensureDataDir();
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}
// ─── Users ───────────────────────────────────────────────────────────────────
function getAllUsers() {
    return readJSON(USERS_FILE, []);
}
function getUserById(id) {
    return getAllUsers().find((u) => u.id === id) ?? null;
}
function getUserByEmail(email) {
    return getAllUsers().find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null;
}
function saveUser(user) {
    const users = getAllUsers();
    const idx = users.findIndex((u) => u.id === user.id);
    if (idx >= 0) {
        users[idx] = user;
    }
    else {
        users.push(user);
    }
    writeJSON(USERS_FILE, users);
}
function deleteUser(id) {
    const users = getAllUsers().filter((u) => u.id !== id);
    writeJSON(USERS_FILE, users);
}
// ─── Introductions ───────────────────────────────────────────────────────────
function getAllIntroductions() {
    return readJSON(INTROS_FILE, []);
}
function saveIntroduction(intro) {
    const intros = getAllIntroductions();
    const idx = intros.findIndex((i) => i.id === intro.id);
    if (idx >= 0) {
        intros[idx] = intro;
    }
    else {
        intros.push(intro);
    }
    writeJSON(INTROS_FILE, intros);
}
function getIntroductionById(id) {
    return getAllIntroductions().find((i) => i.id === id) ?? null;
}
// ─── Live users (profile complete enough to appear in discovery) ─────────────
function getLiveUsers() {
    return getAllUsers().filter((u) => u.isLive && u.profileCompletionScore >= 60);
}
//# sourceMappingURL=store.js.map