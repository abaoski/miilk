export declare class PasswordGenerator {
    static generate(length?: number, includeSymbols?: boolean): string;
    static generateMemorable(): string;
    static generatePIN(length?: number): string;
    private static shuffleString;
}
