export const logIgnored = (context: string) => (error: unknown) => {
    console.warn(`FontMapper: ignored ${context}`, error)
}
