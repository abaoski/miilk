"use strict";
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
exports.PasswordGenerator = void 0;
const crypto = __importStar(require("crypto"));
class PasswordGenerator {
    static generate(length = 16, includeSymbols = true) {
        const lowercase = 'abcdefghijklmnopqrstuvwxyz';
        const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const numbers = '0123456789';
        const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';
        let charset = lowercase + uppercase + numbers;
        if (includeSymbols) {
            charset += symbols;
        }
        let password = '';
        const charsetLength = charset.length;
        password += lowercase[crypto.randomInt(0, lowercase.length)];
        password += uppercase[crypto.randomInt(0, uppercase.length)];
        password += numbers[crypto.randomInt(0, numbers.length)];
        if (includeSymbols) {
            password += symbols[crypto.randomInt(0, symbols.length)];
        }
        const remainingLength = length - password.length;
        for (let i = 0; i < remainingLength; i++) {
            const randomIndex = crypto.randomInt(0, charsetLength);
            password += charset[randomIndex];
        }
        return this.shuffleString(password);
    }
    static generateMemorable() {
        const words = [
            'Eagle', 'Tiger', 'Dragon', 'Phoenix', 'Wolf', 'Bear', 'Falcon', 'Lion',
            'Ocean', 'Mountain', 'River', 'Forest', 'Storm', 'Thunder', 'Crystal', 'Diamond',
            'Sunset', 'Sunrise', 'Moonlight', 'Starlight', 'Rainbow', 'Aurora', 'Comet', 'Galaxy'
        ];
        const word1 = words[crypto.randomInt(0, words.length)];
        const word2 = words[crypto.randomInt(0, words.length)];
        const number = crypto.randomInt(10, 99);
        const symbols = '!@#$%^&*';
        const symbol = symbols[crypto.randomInt(0, symbols.length)];
        return `${word1}-${word2}-${number}${symbol}`;
    }
    static generatePIN(length = 6) {
        let pin = '';
        for (let i = 0; i < length; i++) {
            pin += crypto.randomInt(0, 10);
        }
        return pin;
    }
    static shuffleString(str) {
        const arr = str.split('');
        for (let i = arr.length - 1; i > 0; i--) {
            const j = crypto.randomInt(0, i + 1);
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr.join('');
    }
}
exports.PasswordGenerator = PasswordGenerator;
//# sourceMappingURL=password-generator.util.js.map