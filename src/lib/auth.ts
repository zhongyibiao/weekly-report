/* eslint-disable @typescript-eslint/no-explicit-any */
import NextAuth from "next-auth";
import GitHubProvider from "next-auth/providers/github";

const authOptions: any = {
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID || "",
      clientSecret: process.env.GITHUB_CLIENT_SECRET || "",
    }),
  ],
  callbacks: {
    session: ({ session, token }: any) => {
      if (session.user && token.sub) {
        (session.user as { githubUsername?: string }).githubUsername = token.login;
      }
      return session;
    },
    jwt: ({ token, profile }: any) => {
      if (profile) {
        token.login = (profile as { login?: string }).login;
      }
      return token;
    },
  },
  pages: {
    signIn: "/api/auth/signin",
  },
};

export default NextAuth(authOptions);
export { authOptions };