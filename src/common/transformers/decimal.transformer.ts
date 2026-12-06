// postgres повертає decimal як рядок, тому переводимо в число
export const numericColumn = {
    to: (value: number) => value,
    from: (value: string | null) => (value === null ? null : Number(value))
}
