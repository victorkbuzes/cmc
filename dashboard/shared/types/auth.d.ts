declare module '#auth-utils' {
  interface User {
    name: string
    email: string
    role: 'editor' | 'publisher'
  }
}
export {}
