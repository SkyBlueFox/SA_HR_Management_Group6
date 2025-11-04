import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
// import { verifyUser } from "../../../controllers/Auth.Controller"
import { verifyUser } from "../../../controllers/Auth.Controller"
import { AuthService } from '../../../services/auth.service'


export const authOptions = {
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {

        if (!credentials?.email || !credentials.password) return null
        // const user = await verifyUser(credentials.email, credentials.password)

          const user = await AuthService.verifyUser(credentials.email, credentials.password)
          if (!user) return null

        return {
          id: String(user.id),
          name: user.name,
          email: user.email,
          role: user.role,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
          token.id = user.id
          token.role = user.role
          token.name = user.name     
          token.email = user.email
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id 
        session.user.role = token.role 
        session.user.name = token.name 
        session.user.email = token.email 
      }
      return session
    },
  },
  pages: { signIn: "/login" },
  secret: process.env.NEXTAUTH_SECRET,
}

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }


