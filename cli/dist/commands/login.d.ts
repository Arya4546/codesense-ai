interface LoginOptions {
    url?: string;
    token?: string;
}
export declare function loginCommand(options: LoginOptions): Promise<void>;
export declare function getConfig(): {
    apiUrl: string;
    token: string;
};
export {};
