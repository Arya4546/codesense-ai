interface AnalyzeOptions {
    ext: string;
    json?: boolean;
}
export declare function analyzeCommand(targetPath: string, options: AnalyzeOptions): Promise<void>;
export {};
