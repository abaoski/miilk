import * as crypto from 'crypto';

export class PasswordGenerator {
  /**
   * Generate a cryptographically secure random password
   * 
   * @param length - Length of the password (default: 16)
   * @param includeSymbols - Include special characters (default: true)
   * @returns Generated password string
   */
  static generate(length: number = 16, includeSymbols: boolean = true): string {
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

    // Ensure at least one of each required character type
    password += lowercase[crypto.randomInt(0, lowercase.length)];
    password += uppercase[crypto.randomInt(0, uppercase.length)];
    password += numbers[crypto.randomInt(0, numbers.length)];
    if (includeSymbols) {
      password += symbols[crypto.randomInt(0, symbols.length)];
    }

    // Fill the rest randomly
    const remainingLength = length - password.length;
    for (let i = 0; i < remainingLength; i++) {
      const randomIndex = crypto.randomInt(0, charsetLength);
      password += charset[randomIndex];
    }

    // Shuffle the password to randomize position of guaranteed characters
    return this.shuffleString(password);
  }

  /**
   * Generate a memorable password (easier to type)
   * Format: Word-Word-Number-Symbol (e.g., "Eagle-Sunset-42-!")
   */
  static generateMemorable(): string {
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

  /**
   * Generate a PIN-style password (numbers only)
   */
  static generatePIN(length: number = 6): string {
    let pin = '';
    for (let i = 0; i < length; i++) {
      pin += crypto.randomInt(0, 10);
    }
    return pin;
  }

  private static shuffleString(str: string): string {
    const arr = str.split('');
    for (let i = arr.length - 1; i > 0; i--) {
      const j = crypto.randomInt(0, i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr.join('');
  }
}
